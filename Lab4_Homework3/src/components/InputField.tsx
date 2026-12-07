import { useId } from 'react';
import { useFormContext, type AppealFormValues } from '../context/FormContext';

export interface InputFieldProps {
  name: keyof AppealFormValues;
  label: string;
  placeholder?: string;
  multiline?: boolean;
  type?: 'text' | 'url';
}

export function InputField({
  name,
  label,
  placeholder = '',
  multiline = false,
  type = 'text',
}: InputFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const { values, errors, touched, handleChange, handleBlur } = useFormContext();

  const error = touched[name] ? errors[name] : undefined;

  return (
    <div className="field-group">
      <label className="field-group__label" htmlFor={id}>
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          name={name}
          rows={4}
          className="field-group__input"
          value={values[name]}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => handleChange(name, event.target.value)}
          onBlur={() => handleBlur(name)}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          className="field-group__input"
          value={values[name]}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => handleChange(name, event.target.value)}
          onBlur={() => handleBlur(name)}
        />
      )}
      {error && (
        <span id={errorId} className="field-group__error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
