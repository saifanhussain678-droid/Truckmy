using System.Collections;
using FaizanTruck.Core;
using FaizanTruck.Jobs;
using FaizanTruck.Online;
using UnityEngine;
using UnityEngine.UI;

namespace FaizanTruck.UI
{
    // Scene wiring is described in unity-starter/README.md. All UI is created by the developer in Unity.
    public class GameFlow : MonoBehaviour
    {
        public SupabaseAccount account;
        public GameObject loginPanel, setupPanel, garagePanel, jobsPanel;
        public InputField emailInput, passwordInput, driverInput, companyInput;
        public Text statusText, driverLabel, balanceLabel, levelLabel;
        public Slider xpBar;
        CareerState career;
        int cloudRevision = -1;
        bool guest = true;
        string avatarId = "driver-01";
        public CareerState Career => career;

        void Start() { Show(loginPanel); }
        void Show(GameObject target)
        {
            if (loginPanel) loginPanel.SetActive(target == loginPanel);
            if (setupPanel) setupPanel.SetActive(target == setupPanel);
            if (garagePanel) garagePanel.SetActive(target == garagePanel);
            if (jobsPanel) jobsPanel.SetActive(target == jobsPanel);
        }
        void Status(string message) { if (statusText) statusText.text = message; }
        public void PlayGuest()
        {
            guest = true; cloudRevision = -1; career = GuestSave.Load();
            if (PlayerPrefs.GetInt("faizan_profile_done", 0) == 0) Show(setupPanel);
            else OpenGarage();
        }
        public void LogIn() { if (account && emailInput && passwordInput) StartCoroutine(LoginRoutine()); }
        IEnumerator LoginRoutine()
        {
            Status("Signing in..."); bool success = false; string message = "";
            yield return account.LogIn(emailInput.text.Trim(), passwordInput.text, (ok, msg) => { success = ok; message = msg; });
            passwordInput.text = ""; Status(message);
            if (!success) yield break;
            guest = false; career = new CareerState(); cloudRevision = -1;
            bool loaded = false; CareerState remote = null;
            yield return account.Load((ok, state, revision, msg) => { loaded = ok; remote = state; cloudRevision = revision; message = msg; });
            Status(message);
            // A network failure must not be mistaken for a new account or overwrite its save.
            if (!loaded) { Show(loginPanel); yield break; }
            if (remote == null) Show(setupPanel);
            else { career = remote; OpenGarage(); }
        }
        public void SignUp() { if (account && emailInput && passwordInput) StartCoroutine(SignUpRoutine()); }
        IEnumerator SignUpRoutine()
        {
            Status("Creating account..."); bool success = false; string message = "";
            yield return account.SignUp(emailInput.text.Trim(), passwordInput.text, (ok, msg) => { success = ok; message = msg; });
            passwordInput.text = ""; Status(message);
            if (success && account.IsSignedIn) { guest = false; career = new CareerState(); cloudRevision = -1; Show(setupPanel); }
        }
        public void ForgotPassword() { if (account && emailInput) StartCoroutine(account.RequestPasswordReset(emailInput.text.Trim(), (ok, msg) => Status(msg))); }
        public void ChooseAvatar(string value) { avatarId = value; }
        public void FinishProfile()
        {
            if (career == null) career = new CareerState();
            string driver = driverInput ? driverInput.text.Trim() : "";
            string company = companyInput ? companyInput.text.Trim() : "";
            if (driver.Length == 0 || company.Length == 0) { Status("Enter a driver and company name."); return; }
            career.driverName = driver; career.companyName = company; career.avatarId = avatarId;
            if (guest) { GuestSave.Save(career); PlayerPrefs.SetInt("faizan_profile_done", 1); PlayerPrefs.Save(); OpenGarage(); }
            else StartCoroutine(SaveCloudThenOpen());
        }
        IEnumerator SaveCloudThenOpen()
        {
            bool success = false;
            yield return account.Save(career, cloudRevision, (ok, revision, msg) => { success = ok; if (ok) cloudRevision = revision; Status(msg); });
            if (success) OpenGarage();
        }
        // Call only after a user explicitly confirms they want to upload their guest save to an empty account.
        public void LinkGuestToEmptyAccount() { if (!guest && cloudRevision == -1 && account && account.IsSignedIn) StartCoroutine(LinkGuest()); }
        IEnumerator LinkGuest()
        {
            CareerState local = GuestSave.Load(); bool saved = false;
            yield return account.Save(local, -1, (ok, revision, msg) => { saved = ok; if (ok) cloudRevision = revision; Status(msg); });
            if (saved) { career = local; OpenGarage(); }
        }
        public void OpenGarage()
        {
            if (career == null) return;
            if (driverLabel) driverLabel.text = career.driverName + " · " + career.companyName;
            if (balanceLabel) balanceLabel.text = "₹ " + career.balanceRupees.ToString("N0", System.Globalization.CultureInfo.GetCultureInfo("en-IN"));
            if (levelLabel) levelLabel.text = "LEVEL " + career.Level;
            if (xpBar) xpBar.value = career.LevelProgress;
            Show(garagePanel);
        }
        public void OpenJobs() { Show(jobsPanel); }
        // Call after the game has verified a delivery, never merely when a contract is selected.
        public void CompleteDelivery(Contract contract)
        {
            if (career == null || contract == null || !career.CompleteJob(contract.id, contract.rewardRupees, contract.rewardXp, contract.distanceKm)) return;
            if (guest) GuestSave.Save(career);
            else if (account && account.IsSignedIn) StartCoroutine(SaveCloudThenOpen());
        }
        public void LogOut() { if (account) StartCoroutine(LogoutRoutine()); }
        IEnumerator LogoutRoutine() { yield return account.LogOut(null); guest = true; career = null; cloudRevision = -1; Show(loginPanel); Status("Signed out."); }
    }
}
