using System;
using System.Collections.Generic;
using UnityEngine;

namespace FaizanTruck.Core
{
    [Serializable]
    public class CareerState
    {
        public int schemaVersion = 1;
        public string driverName = "Guest Driver";
        public string companyName = "My Transport Co.";
        public string avatarId = "driver-01";
        public long balanceRupees = 125000;
        public int xp;
        public float kilometres;
        public int deliveries;
        public string currentTruckId = "indian-cargo";
        public List<string> ownedTruckIds = new List<string> { "indian-cargo" };
        public List<string> ownedTrailerIds = new List<string>();
        public List<string> garageIds = new List<string> { "rajasthan-jaipur" };
        public List<string> completedJobIds = new List<string>();

        public int Level => 1 + Mathf.Max(0, xp) / 1000;
        public float LevelProgress => (Mathf.Max(0, xp) % 1000) / 1000f;

        // Duplicate IDs are ignored; a production server must validate payouts itself.
        public bool CompleteJob(string jobId, int rewardRupees, int rewardXp, float distanceKm)
        {
            if (string.IsNullOrEmpty(jobId) || rewardRupees < 0 || rewardXp < 0 || distanceKm < 0 || completedJobIds.Contains(jobId)) return false;
            balanceRupees += rewardRupees;
            xp += rewardXp;
            kilometres += distanceKm;
            deliveries++;
            completedJobIds.Add(jobId);
            return true;
        }
    }

    public static class GuestSave
    {
        const string SaveKey = "faizan_truck_guest_v1";
        public static CareerState Load()
        {
            if (!PlayerPrefs.HasKey(SaveKey)) return new CareerState();
            try { return JsonUtility.FromJson<CareerState>(PlayerPrefs.GetString(SaveKey)) ?? new CareerState(); }
            catch (Exception) { return new CareerState(); }
        }
        public static void Save(CareerState state)
        {
            if (state == null) throw new ArgumentNullException(nameof(state));
            PlayerPrefs.SetString(SaveKey, JsonUtility.ToJson(state));
            PlayerPrefs.Save();
        }
        public static void Reset() { PlayerPrefs.DeleteKey(SaveKey); PlayerPrefs.Save(); }
    }
}
