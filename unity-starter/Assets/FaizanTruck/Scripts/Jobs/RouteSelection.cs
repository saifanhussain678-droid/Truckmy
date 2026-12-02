using System;
using System.Collections.Generic;
using UnityEngine;

namespace FaizanTruck.Jobs
{
    public class RouteSelection : MonoBehaviour
    {
        public Hub Origin { get; private set; }
        public Hub Destination { get; private set; }
        public List<Contract> Contracts { get; private set; } = new List<Contract>();
        public event Action Changed;
        // Hook each region's Button to SelectRegion(index). First tap selects origin, second destination.
        public void SelectRegion(int index)
        {
            if (index < 0 || index >= IndiaJobs.Hubs.Length) return;
            if (Origin == null || Destination != null) { Origin = IndiaJobs.Hubs[index]; Destination = null; Contracts.Clear(); }
            else if (Origin.region != IndiaJobs.Hubs[index].region)
            {
                Destination = IndiaJobs.Hubs[index];
                Contracts = IndiaJobs.Generate(Origin, Destination, UnityEngine.Random.Range(0, int.MaxValue));
            }
            Changed?.Invoke();
        }
        public void ResetRoute() { Origin = Destination = null; Contracts.Clear(); Changed?.Invoke(); }
    }
}
