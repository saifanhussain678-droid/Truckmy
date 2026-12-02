using System;
using System.Collections;
using System.Text;
using FaizanTruck.Core;
using UnityEngine;
using UnityEngine.Networking;

namespace FaizanTruck.Online
{
    // Wire project URL and the public publishable/anon key in the Inspector. Never use a service-role key in a client.
    public class SupabaseAccount : MonoBehaviour
    {
        [SerializeField] string projectUrl;
        [SerializeField] string publicAnonKey;
        [Serializable] class User { public string id; public string email; }
        [Serializable] class AuthResponse { public string access_token; public string refresh_token; public User user; }
        [Serializable] class Credentials { public string email; public string password; }
        [Serializable] class EmailRequest { public string email; }
        [Serializable] class SaveRow { public string user_id; public int revision; public CareerState payload; }
        [Serializable] class SaveRows { public SaveRow[] items; }
        AuthResponse session;
        public bool IsSignedIn => session != null && !string.IsNullOrEmpty(session.access_token) && session.user != null && !string.IsNullOrEmpty(session.user.id);
        public string Email => IsSignedIn ? session.user.email : null;
        bool Configured => Uri.TryCreate(projectUrl, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps && !string.IsNullOrWhiteSpace(publicAnonKey);
        string BaseUrl => projectUrl.TrimEnd('/');

        public IEnumerator SignUp(string email, string password, Action<bool, string> done)
        {
            if (!Configured) { done(false, "Configure the HTTPS project URL and public key."); yield break; }
            using (var req = Request("POST", BaseUrl + "/auth/v1/signup", JsonUtility.ToJson(new Credentials { email = email, password = password }), false))
            {
                yield return req.SendWebRequest();
                if (req.result != UnityWebRequest.Result.Success) { done(false, Error(req)); yield break; }
                session = JsonUtility.FromJson<AuthResponse>(req.downloadHandler.text);
                done(true, IsSignedIn ? "Signed in." : "Check your email to verify your account, then log in.");
            }
        }
        public IEnumerator LogIn(string email, string password, Action<bool, string> done)
        {
            if (!Configured) { done(false, "Configure the HTTPS project URL and public key."); yield break; }
            using (var req = Request("POST", BaseUrl + "/auth/v1/token?grant_type=password", JsonUtility.ToJson(new Credentials { email = email, password = password }), false))
            {
                yield return req.SendWebRequest();
                if (req.result != UnityWebRequest.Result.Success) { done(false, Error(req)); yield break; }
                session = JsonUtility.FromJson<AuthResponse>(req.downloadHandler.text);
                done(IsSignedIn, IsSignedIn ? "Signed in." : "No session returned.");
            }
        }
        public IEnumerator RequestPasswordReset(string email, Action<bool, string> done)
        {
            if (!Configured) { done(false, "Configure the HTTPS project URL and public key."); yield break; }
            using (var req = Request("POST", BaseUrl + "/auth/v1/recover", JsonUtility.ToJson(new EmailRequest { email = email }), false))
            {
                yield return req.SendWebRequest();
                done(req.result == UnityWebRequest.Result.Success, req.result == UnityWebRequest.Result.Success ? "If the account exists, check your email." : Error(req));
            }
        }
        public IEnumerator LogOut(Action done)
        {
            if (IsSignedIn && Configured)
            {
                using (var req = Request("POST", BaseUrl + "/auth/v1/logout", "{}", true)) { yield return req.SendWebRequest(); }
            }
            session = null; done?.Invoke();
        }
        // revision = -1 means no remote row exists. An update with an old revision reports a conflict.
        public IEnumerator Load(Action<bool, CareerState, int, string> done)
        {
            if (!Configured || !IsSignedIn) { done(false, null, -1, "Please log in first."); yield break; }
            string url = BaseUrl + "/rest/v1/player_saves?user_id=eq." + UnityWebRequest.EscapeURL(session.user.id) + "&select=user_id,revision,payload";
            using (var req = Request("GET", url, null, true))
            {
                yield return req.SendWebRequest();
                if (req.result != UnityWebRequest.Result.Success) { done(false, null, -1, Error(req)); yield break; }
                SaveRows rows = JsonUtility.FromJson<SaveRows>("{\"items\":" + req.downloadHandler.text + "}");
                if (rows == null || rows.items == null || rows.items.Length == 0) done(true, null, -1, "No cloud save yet.");
                else done(true, rows.items[0].payload, rows.items[0].revision, "Cloud save loaded.");
            }
        }
        public IEnumerator Save(CareerState state, int expectedRevision, Action<bool, int, string> done)
        {
            if (!Configured || !IsSignedIn || state == null) { done(false, expectedRevision, "Log in and provide a save first."); yield break; }
            int next = expectedRevision + 1;
            var row = new SaveRow { user_id = session.user.id, revision = next, payload = state };
            string url = BaseUrl + "/rest/v1/player_saves";
            if (expectedRevision >= 0) url += "?user_id=eq." + UnityWebRequest.EscapeURL(session.user.id) + "&revision=eq." + expectedRevision;
            using (var req = Request(expectedRevision < 0 ? "POST" : "PATCH", url, JsonUtility.ToJson(row), true))
            {
                req.SetRequestHeader("Prefer", "return=representation");
                yield return req.SendWebRequest();
                if (req.result != UnityWebRequest.Result.Success) { done(false, expectedRevision, req.responseCode == 409 ? "Cloud save conflict. Reload before saving." : Error(req)); yield break; }
                SaveRows rows = JsonUtility.FromJson<SaveRows>("{\"items\":" + req.downloadHandler.text + "}");
                if (rows == null || rows.items == null || rows.items.Length == 0) { done(false, expectedRevision, "Cloud save changed elsewhere. Reload before saving."); yield break; }
                done(true, rows.items[0].revision, "Cloud save synced.");
            }
        }
        UnityWebRequest Request(string method, string url, string json, bool authenticated)
        {
            var req = new UnityWebRequest(url, method) { downloadHandler = new DownloadHandlerBuffer(), timeout = 20 };
            if (json != null) { req.uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes(json)); req.SetRequestHeader("Content-Type", "application/json"); }
            req.SetRequestHeader("apikey", publicAnonKey);
            req.SetRequestHeader("Authorization", "Bearer " + (authenticated ? session.access_token : publicAnonKey));
            return req;
        }
        static string Error(UnityWebRequest req) => "Request failed (" + req.responseCode + "). Check your connection, account, and backend configuration.";
    }
}
