using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.Events;

namespace FaizanTruck.Driving
{
    public class VirtualSteering : MonoBehaviour, IPointerDownHandler, IDragHandler, IPointerUpHandler, ICancelHandler
    {
        public RectTransform wheelVisual;
        public float dragPixelsForFullLock = 100f;
        public float rotationDegrees = 100f;
        public UnityEvent<float> onSteer;
        int activePointer = int.MinValue;
        float startX;
        public void OnPointerDown(PointerEventData e) { if (activePointer != int.MinValue) return; activePointer = e.pointerId; startX = e.position.x; }
        public void OnDrag(PointerEventData e)
        {
            if (e.pointerId != activePointer) return;
            float value = Mathf.Clamp((e.position.x - startX) / Mathf.Max(1, dragPixelsForFullLock), -1, 1);
            if (wheelVisual) wheelVisual.localRotation = Quaternion.Euler(0, 0, -value * rotationDegrees);
            onSteer.Invoke(value);
        }
        public void OnPointerUp(PointerEventData e) { if (e.pointerId == activePointer) ResetWheel(); }
        public void OnCancel(BaseEventData e) { ResetWheel(); }
        void OnDisable() { ResetWheel(); }
        void OnApplicationFocus(bool focus) { if (!focus) ResetWheel(); }
        void ResetWheel() { activePointer = int.MinValue; if (wheelVisual) wheelVisual.localRotation = Quaternion.identity; onSteer.Invoke(0); }
    }
}
