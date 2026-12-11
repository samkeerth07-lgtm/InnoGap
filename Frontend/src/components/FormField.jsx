export default function FormField({ id, label, hint, placeholder, value, onChange, rows = 6, disabled = false }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-[var(--ink)]">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs leading-5 text-[var(--muted)]">
          {hint}
        </p>
      )}
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={`mt-2.5 w-full resize-y rounded-2xl border border-[var(--border)] bg-[var(--muted-bg)]/60 p-4 text-sm leading-6 text-[var(--ink)] placeholder:text-[var(--muted)]/75 outline-none transition focus:border-[var(--btn-primary)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--btn-primary)]/10 ${
          disabled ? 'cursor-not-allowed opacity-60' : ''
        }`}
      />
    </div>
  )
}
