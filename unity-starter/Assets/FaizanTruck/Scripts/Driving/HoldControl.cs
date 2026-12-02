using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.Events;

namespace FaizanTruck.Driving
{
    // Wire Value Changed to TruckController.SetThrottle/SetBrake/SetSteer in the Inspector.
    public class HoldControl : MonoBehaviour, IPointerDownHandler, IPointerUpHandler, ICancelHandler
    {
        [Range(-1, 1)] public float pressedValue = 1;
        public UnityEvent<float> onValueChanged;
        public void OnPointerDown(PointerEventData eventData) { onValueChanged.Invoke(pressedValue); }
        public void OnPointerUp(PointerEventData eventData) { onValueChanged.Invoke(0); }
        public void OnCancel(BaseEventData eventData) { onValueChanged.Invoke(0); }
        void OnDisable() { onValueChanged.Invoke(0); }
        void OnApplicationFocus(bool focus) { if (!focus) onValueChanged.Invoke(0); }
    }
}
