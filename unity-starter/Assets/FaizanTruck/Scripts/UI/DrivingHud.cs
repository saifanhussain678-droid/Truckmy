using FaizanTruck.Driving;
using UnityEngine;
using UnityEngine.UI;

namespace FaizanTruck.UI
{
    // Attach in a scene and wire only the controls you actually provide.
    public class DrivingHud : MonoBehaviour
    {
        public TruckController truck;
        public Text speedText, rpmText, gearText, fuelText, damageText;
        public GameObject leftIndicator, rightIndicator;
        public Camera[] cameras;
        int cameraIndex;
        bool indicateLeft, indicateRight, hazards;
        void Start() { SelectCamera(0); }
        void Update()
        {
            if (!truck) return;
            if (speedText) speedText.text = Mathf.RoundToInt(truck.SpeedKmh) + " km/h";
            if (rpmText) rpmText.text = Mathf.RoundToInt(truck.ApproximateRpm) + " RPM";
            if (gearText) gearText.text = truck.direction > 0 ? "D" : truck.direction < 0 ? "R" : "N";
            if (fuelText) fuelText.text = Mathf.RoundToInt(truck.fuel * 100) + "%";
            if (damageText) damageText.text = Mathf.RoundToInt(truck.damage * 100) + "%";
            bool blink = (Time.unscaledTime % 1f) < 0.5f;
            if (leftIndicator) leftIndicator.SetActive(blink && (indicateLeft || hazards));
            if (rightIndicator) rightIndicator.SetActive(blink && (indicateRight || hazards));
        }
        public void ToggleLeft() { indicateLeft = !indicateLeft; if (indicateLeft) indicateRight = false; }
        public void ToggleRight() { indicateRight = !indicateRight; if (indicateRight) indicateLeft = false; }
        public void ToggleHazards() { hazards = !hazards; }
        public void NextCamera() { if (cameras != null && cameras.Length > 0) SelectCamera((cameraIndex + 1) % cameras.Length); }
        void SelectCamera(int index)
        {
            if (cameras == null || cameras.Length == 0) return;
            cameraIndex = Mathf.Clamp(index, 0, cameras.Length - 1);
            for (int i = 0; i < cameras.Length; i++) if (cameras[i]) cameras[i].gameObject.SetActive(i == cameraIndex);
        }
        public void Pause(bool paused) { Time.timeScale = paused ? 0 : 1; }
        void OnDisable() { Time.timeScale = 1; }
    }
}
