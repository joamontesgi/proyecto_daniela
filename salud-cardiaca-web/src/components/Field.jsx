export function Field({ label, helper, error, children }) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      {children}
      {error ? (
        <div className="err">{error}</div>
      ) : helper ? (
        <div className="helper">{helper}</div>
      ) : null}
    </div>
  );
}

export function Input({
  label,
  helper,
  error,
  type = 'text',
  value,
  onChange,
  ...rest
}) {
  return (
    <Field label={label} helper={helper} error={error}>
      <input
        type={type}
        value={value === null || value === undefined ? '' : value}
        onChange={(e) => onChange?.(e.target.value)}
        className={error ? 'err-input' : ''}
        {...rest}
      />
    </Field>
  );
}

export function Textarea({ label, helper, error, value, onChange, ...rest }) {
  return (
    <Field label={label} helper={helper} error={error}>
      <textarea
        value={value || ''}
        onChange={(e) => onChange?.(e.target.value)}
        rows={3}
        className={error ? 'err-input' : ''}
        {...rest}
      />
    </Field>
  );
}

export function SelectNative({ label, helper, error, value, onChange, options, ...rest }) {
  return (
    <Field label={label} helper={helper} error={error}>
      <select
        value={value === null || value === undefined ? '' : value}
        onChange={(e) => onChange?.(e.target.value)}
        {...rest}
      >
        {options.map((opt) => {
          const v = typeof opt === 'object' ? opt.value : opt;
          const lbl = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={String(v)} value={v}>
              {lbl}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

export function ChipsSelect({ label, helper, error, value, onChange, options }) {
  return (
    <Field label={label} helper={helper} error={error}>
      <div className="chips">
        {options.map((opt) => {
          const v = typeof opt === 'object' ? opt.value : opt;
          const lbl = typeof opt === 'object' ? opt.label : opt;
          const active = String(value) === String(v);
          return (
            <button
              type="button"
              key={String(v)}
              className={`chip ${active ? 'active' : ''}`}
              onClick={() => onChange(v)}
            >
              {lbl}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

export function Toggle({ label, helper, value, onChange }) {
  return (
    <div
      className="switch-row"
      role="button"
      tabIndex={0}
      onClick={() => onChange(!value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onChange(!value);
        }
      }}
    >
      <div className="label">
        <div>{label}</div>
        {helper && <div className="helper">{helper}</div>}
      </div>
      <div className={`switch-toggle ${value ? 'on' : ''}`} />
    </div>
  );
}
