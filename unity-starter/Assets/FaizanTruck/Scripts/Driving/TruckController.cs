using UnityEngine;

namespace FaizanTruck.Driving
{
    // Prototype only: configure WheelColliders and chassis in the editor, then tune on-device.
    [RequireComponent(typeof(Rigidbody))]
    public class TruckController : MonoBehaviour
    {
        [System.Serializable] public class Axle
        {
            public WheelCollider left, right;
            public Transform leftVisual, rightVisual;
            public bool steering, driven;
        }
        public Axle[] axles;
        public Transform centreOfMass;
        [Min(0)] public float engineTorque = 1800f;
        [Min(0)] public float brakeTorque = 3500f;
        [Range(0, 45)] public float maxSteerAngle = 28f;
        [Min(0)] public float maxSpeedKmh = 100f;
        [Range(0, 1)] public float fuel = 1f;
        [Range(0, 1)] public float damage;
        public bool engineOn = true;
        public bool parkingBrake;
        public int direction = 1; // D=1, N=0, R=-1
        public int retarder; // 0..5
        [HideInInspector] public float throttle, brake, steer;
        Rigidbody body;
        public float SpeedKmh => body == null ? 0 : body.velocity.magnitude * 3.6f;
        public float ApproximateRpm => engineOn ? Mathf.Lerp(700, 2400, Mathf.Clamp01(SpeedKmh / Mathf.Max(maxSpeedKmh, 1))) : 0;

        void Awake()
        {
            body = GetComponent<Rigidbody>();
            if (centreOfMass != null) body.centerOfMass = transform.InverseTransformPoint(centreOfMass.position);
        }
        void FixedUpdate()
        {
            float gas = Mathf.Clamp01(throttle);
            float braking = parkingBrake ? 1f : Mathf.Clamp01(brake);
            float motor = engineOn && fuel > 0 && SpeedKmh < maxSpeedKmh ? gas * engineTorque * Mathf.Clamp(direction, -1, 1) : 0;
            float retardForce = Mathf.Clamp(retarder, 0, 5) * brakeTorque * 0.08f;
            foreach (var axle in axles)
            {
                if (axle.left == null || axle.right == null) continue;
                axle.left.steerAngle = axle.right.steerAngle = axle.steering ? Mathf.Clamp(steer, -1, 1) * maxSteerAngle : 0;
                axle.left.motorTorque = axle.right.motorTorque = axle.driven ? motor : 0;
                axle.left.brakeTorque = axle.right.brakeTorque = braking * brakeTorque + retardForce;
                UpdateVisual(axle.left, axle.leftVisual); UpdateVisual(axle.right, axle.rightVisual);
            }
            if (engineOn && gas > 0 && SpeedKmh > 0.5f) fuel = Mathf.Max(0, fuel - gas * Time.fixedDeltaTime * 0.00004f);
        }
        static void UpdateVisual(WheelCollider collider, Transform visual)
        {
            if (visual == null) return;
            collider.GetWorldPose(out Vector3 position, out Quaternion rotation);
            visual.SetPositionAndRotation(position, rotation);
        }
        public void SetThrottle(float value) { throttle = Mathf.Clamp01(value); }
        public void SetBrake(float value) { brake = Mathf.Clamp01(value); }
        public void SetSteer(float value) { steer = Mathf.Clamp(value, -1, 1); }
        public void SetDirection(int value) { direction = Mathf.Clamp(value, -1, 1); }
        public void SetRetarder(float value) { retarder = Mathf.Clamp(Mathf.RoundToInt(value), 0, 5); }
        public void ToggleEngine() { engineOn = !engineOn; }
        public void ToggleParkingBrake() { parkingBrake = !parkingBrake; }
        void OnDisable() { throttle = brake = steer = 0; }
    }
}
