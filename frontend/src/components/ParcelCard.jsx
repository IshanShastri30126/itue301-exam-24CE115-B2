import { useState } from 'react';

const STATUS_COLORS = {
  booked: { background: 'rgba(37, 99, 235, 0.14)', color: '#2563eb', borderColor: 'rgba(37, 99, 235, 0.3)' },
  'in-transit': { background: 'rgba(234, 88, 12, 0.14)', color: '#ea580c', borderColor: 'rgba(234, 88, 12, 0.3)' },
  'out-for-delivery': { background: 'rgba(147, 51, 234, 0.14)', color: '#9333ea', borderColor: 'rgba(147, 51, 234, 0.3)' },
  delivered: { background: 'rgba(22, 163, 74, 0.14)', color: '#16a34a', borderColor: 'rgba(22, 163, 74, 0.3)' },
  cancelled: { background: 'rgba(100, 116, 139, 0.14)', color: '#64748b', borderColor: 'rgba(100, 116, 139, 0.3)' },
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
  const [copied, setCopied] = useState(false);
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.booked;
  const activeStepIndex = TRACKER_STEPS.findIndex((s) => s.key === status);
  const isCancelled = status === 'cancelled';

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(trackingId).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <article className="parcel-card animate-in">
      <div className="parcel-card-top">
        <div>
          <span className="detail-label">Tracking ID</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <span className="parcel-tracking mono">{trackingId}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="btn btn-outline btn-sm"
              style={{ padding: '0.18rem 0.45rem', fontSize: '0.7rem', borderRadius: '6px' }}
              title="Copy tracking ID"
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
        <div className="parcel-badges">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="status-pill" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="tracker-route">
        <span>{originHub?.city || 'Origin Hub'}</span>
        <span className="route-arrow">──✈──</span>
        <span>{destinationCity}</span>
      </div>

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
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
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
