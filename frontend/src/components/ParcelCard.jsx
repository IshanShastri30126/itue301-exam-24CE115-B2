const STATUS_COLORS = {
  booked: { background: '#dbeafe', color: '#1d4ed8', borderColor: '#bfdbfe' },
  'in-transit': { background: '#ffedd5', color: '#c2410c', borderColor: '#fed7aa' },
  'out-for-delivery': { background: '#f3e8ff', color: '#7e22ce', borderColor: '#e9d5ff' },
  delivered: { background: '#dcfce7', color: '#15803d', borderColor: '#bbf7d0' },
  cancelled: { background: '#f1f5f9', color: '#475569', borderColor: '#e2e8f0' },
};

const TRACKER_STEPS = [
  { key: 'booked', label: 'Booked' },
  { key: 'in-transit', label: 'In Transit' },
  { key: 'out-for-delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

/**
 * Presentational component for a single parcel with a 4-stage visual shipment tracker.
 * Receives data and onCancel callback via props without calling any API directly.
 */
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHub,
}) {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.booked;
  const activeStepIndex = TRACKER_STEPS.findIndex((s) => s.key === status);
  const isCancelled = status === 'cancelled';

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <span className="detail-label">Tracking ID</span>
          <div className="parcel-tracking mono">{trackingId}</div>
        </div>
        <div className="parcel-badges">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="status-pill" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      {/* Route banner */}
      <div className="tracker-route">
        <span className="route-city">{originHub?.city || 'Origin Hub'}</span>
        <span className="route-arrow">→</span>
        <span className="route-city">{destinationCity}</span>
      </div>

      {/* Visual Shipment Progress Tracker */}
      {isCancelled ? (
        <div className="tracker-cancelled">
          Shipment cancelled — no further transit updates
        </div>
      ) : (
        <div className="tracker-stepper" aria-label={`Shipment progress: ${status}`}>
          {TRACKER_STEPS.map((step, index) => {
            const isCompleted = index <= activeStepIndex;
            const isCurrent = index === activeStepIndex;
            return (
              <div
                key={step.key}
                className={`tracker-step ${isCompleted ? 'completed' : ''} ${
                  isCurrent ? 'current' : ''
                }`}
              >
                <div className="tracker-dot-row">
                  <span className="tracker-dot">{isCompleted ? '✓' : index + 1}</span>
                  {index < TRACKER_STEPS.length - 1 && (
                    <span
                      className={`tracker-line ${
                        index < activeStepIndex ? 'completed' : ''
                      }`}
                    />
                  )}
                </div>
                <span className="tracker-label">{step.label}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="parcel-details">
        <div>
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div>
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div>
          <span className="detail-label">Service</span>
          <span className="detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>
        <div>
          <span className="detail-label">Charge</span>
          <span className="detail-value mono">₹{charge}</span>
        </div>
      </div>

      <div className="parcel-card-footer">
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {status === 'booked' ? 'Eligible for cancellation' : 'Status locked for cancellation'}
        </span>
        {status === 'booked' && (
          <button
            type="button"
            onClick={() => onCancel(trackingId)}
            className="btn btn-danger-outline btn-sm"
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
