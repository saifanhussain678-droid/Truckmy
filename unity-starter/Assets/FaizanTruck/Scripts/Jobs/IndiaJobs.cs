using System;
using System.Collections.Generic;
using UnityEngine;

namespace FaizanTruck.Jobs
{
    [Serializable] public class Hub
    {
        public string region, city;
        public float latitude, longitude;
        public Hub(string region, string city, float latitude, float longitude) { this.region = region; this.city = city; this.latitude = latitude; this.longitude = longitude; }
    }
    [Serializable] public class Contract
    {
        public string id, origin, originCity, destination, destinationCity, cargo;
        public int weightTonnes, distanceKm, estimatedHours, rewardRupees, rewardXp;
    }
    public static class IndiaJobs
    {
        // One illustrative hub per state/UT; coordinates are approximate, not a road network.
        public static readonly Hub[] Hubs = {
            new Hub("Andhra Pradesh","Visakhapatnam",17.69f,83.22f), new Hub("Arunachal Pradesh","Itanagar",27.08f,93.61f),
            new Hub("Assam","Guwahati",26.14f,91.74f), new Hub("Bihar","Patna",25.61f,85.14f),
            new Hub("Chhattisgarh","Raipur",21.25f,81.63f), new Hub("Goa","Panaji",15.49f,73.83f),
            new Hub("Gujarat","Ahmedabad",23.02f,72.57f), new Hub("Haryana","Gurugram",28.46f,77.03f),
            new Hub("Himachal Pradesh","Shimla",31.10f,77.17f), new Hub("Jharkhand","Ranchi",23.34f,85.31f),
            new Hub("Karnataka","Bengaluru",12.97f,77.59f), new Hub("Kerala","Kochi",9.93f,76.27f),
            new Hub("Madhya Pradesh","Indore",22.72f,75.86f), new Hub("Maharashtra","Mumbai",19.08f,72.88f),
            new Hub("Manipur","Imphal",24.82f,93.94f), new Hub("Meghalaya","Shillong",25.58f,91.89f),
            new Hub("Mizoram","Aizawl",23.73f,92.72f), new Hub("Nagaland","Kohima",25.67f,94.11f),
            new Hub("Odisha","Bhubaneswar",20.30f,85.82f), new Hub("Punjab","Amritsar",31.63f,74.87f),
            new Hub("Rajasthan","Jaipur",26.91f,75.79f), new Hub("Sikkim","Gangtok",27.33f,88.61f),
            new Hub("Tamil Nadu","Chennai",13.08f,80.27f), new Hub("Telangana","Hyderabad",17.39f,78.49f),
            new Hub("Tripura","Agartala",23.83f,91.28f), new Hub("Uttar Pradesh","Lucknow",26.85f,80.95f),
            new Hub("Uttarakhand","Dehradun",30.32f,78.03f), new Hub("West Bengal","Kolkata",22.57f,88.36f),
            new Hub("Andaman and Nicobar Islands","Port Blair",11.62f,92.73f), new Hub("Chandigarh","Chandigarh",30.73f,76.78f),
            new Hub("Dadra and Nagar Haveli and Daman and Diu","Daman",20.40f,72.83f), new Hub("Delhi","New Delhi",28.61f,77.21f),
            new Hub("Jammu and Kashmir","Srinagar",34.08f,74.80f), new Hub("Ladakh","Leh",34.15f,77.58f),
            new Hub("Lakshadweep","Kavaratti",10.57f,72.64f), new Hub("Puducherry","Puducherry",11.93f,79.83f)
        };
        static readonly string[] Cargo = { "Industrial machinery", "Construction materials", "FMCG", "Grains", "Fuel tanker", "Container", "Electronics" };
        public static List<Contract> Generate(Hub from, Hub to, int seed)
        {
            if (from == null || to == null || from.region == to.region) return new List<Contract>();
            // Sea routes are not implemented; never present island jobs as drivable road routes.
            if (IsIsland(from) || IsIsland(to)) return new List<Contract>();
            var rng = new System.Random(seed);
            int distance = Mathf.Max(30, Mathf.RoundToInt(GreatCircleKm(from, to) * 1.3f / 10) * 10);
            var jobs = new List<Contract>();
            for (int i = 0; i < 4; i++)
            {
                int cargoIndex = (seed & int.MaxValue) % Cargo.Length;
                cargoIndex = (cargoIndex + i) % Cargo.Length;
                int weight = 8 + rng.Next(0, 17);
                jobs.Add(new Contract { id = Guid.NewGuid().ToString(), origin = from.region, originCity = from.city, destination = to.region, destinationCity = to.city,
                    cargo = Cargo[cargoIndex], weightTonnes = weight, distanceKm = distance, estimatedHours = Mathf.Max(1, Mathf.CeilToInt(distance / 50f)),
                    rewardRupees = Mathf.RoundToInt((distance * (24 + weight * 0.8f)) / 100f) * 100, rewardXp = Mathf.Max(50, distance / 2) });
            }
            return jobs;
        }
        static bool IsIsland(Hub h) => h.region == "Andaman and Nicobar Islands" || h.region == "Lakshadweep";
        static float GreatCircleKm(Hub a, Hub b)
        {
            float lat1 = a.latitude * Mathf.Deg2Rad, lat2 = b.latitude * Mathf.Deg2Rad;
            float dlat = (b.latitude - a.latitude) * Mathf.Deg2Rad, dlon = (b.longitude - a.longitude) * Mathf.Deg2Rad;
            float h = Mathf.Pow(Mathf.Sin(dlat / 2), 2) + Mathf.Cos(lat1) * Mathf.Cos(lat2) * Mathf.Pow(Mathf.Sin(dlon / 2), 2);
            return 12742f * Mathf.Asin(Mathf.Sqrt(Mathf.Clamp01(h)));
        }
    }
}
