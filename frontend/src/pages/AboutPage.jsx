const SYSTEM_SPECS = [
  {
    section: 'Web Interface',
    items: [
      { label: 'Location', value: 'frontend/src/' },
      { label: 'Framework', value: 'React 19 and Vite' },
      { label: 'Dev Proxy', value: 'Forwards /predict, /health, and /classes to port 8000' },
    ],
  },
  {
    section: 'Middleware Layer',
    items: [
      { label: 'Location', value: 'backend/middleware/' },
      { label: 'CORS Policy', value: 'Configured outermost for localhost origins' },
      { label: 'Upload Validation', value: 'Verifies multipart/form-data and enforces 10 MB limit' },
      { label: 'Request Logging', value: 'Attaches X-Request-ID and X-Process-Time-Ms headers' },
      { label: 'Error Handling', value: 'Returns consistent JSON error responses across routes' },
    ],
  },
  {
    section: 'Keras Model Service',
    items: [
      { label: 'Model File', value: 'model/plant_health_model.keras' },
      { label: 'Class Labels', value: 'model/class_names.csv (10 ordered tomato classes)' },
      { label: 'Architecture', value: 'EfficientNetB0 with internal rescaling and softmax head' },
      { label: 'Input Tensor', value: '224 x 224 RGB float32' },
    ],
  },
  {
    section: 'HTTP Endpoints',
    items: [
      { label: 'GET /health', value: 'Reports model load state and class count' },
      { label: 'GET /classes', value: 'Returns all ten supported tomato labels' },
      { label: 'POST /predict', value: 'Accepts image upload under the file field and returns top predictions' },
    ],
  },
]

export default function AboutPage() {
  return (
    <div className="container page">
      <section className="hero hero-left">
        <p className="eyebrow">Technical Specifications</p>
        <h1>How the system fits together.</h1>
        <p className="hero-subtitle">
          A clean separation between the web interface, FastAPI middleware, and
          the saved Keras model artifacts.
        </p>
      </section>

      <div className="specs-stack">
        {SYSTEM_SPECS.map((group) => (
          <section key={group.section} className="surface spec-card">
            <h2 className="spec-heading">{group.section}</h2>
            <dl className="spec-table">
              {group.items.map((item) => (
                <div key={item.label} className="spec-table-row">
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  )
}
