import { useState, type FormEvent } from 'react';
import {
  FormContext,
  type AppealFormErrors,
  type AppealFormValues,
} from '../context/FormContext';
import type { PlayerDossier } from '../data/dossiers';
import type { SubmittedAppeal } from '../hooks/useAppeals';
import { InputField } from './InputField';
import { ShowData } from './ShowData';

const INITIAL_VALUES: AppealFormValues = {
  appellantName: '',
  confirmCaseCode: '',
  evidenceUrl: '',
  rationale: '',
};

export function validateAppealForm(
  values: AppealFormValues,
  expectedCaseCode: string,
): AppealFormErrors {
  const errors: AppealFormErrors = {};

  if (values.appellantName.trim().length < 2) {
    errors.appellantName = 'Appellant or legal counsel name must be at least 2 characters.';
  }

  // Synchronous cross-field / case-contract validation (zero useEffect)
  if (values.confirmCaseCode.trim().toUpperCase() !== expectedCaseCode.toUpperCase()) {
    errors.confirmCaseCode = `Case confirmation code must exactly match ${expectedCaseCode}.`;
  }

  if (!/^https:\/\/.+/i.test(values.evidenceUrl.trim())) {
    errors.evidenceUrl = 'Evidence link must be a valid HTTPS URL (https://...).';
  }

  if (values.rationale.trim().length < 20) {
    errors.rationale = 'Appeal rationale must contain at least 20 characters.';
  }

  return errors;
}

export interface AppealFormProps {
  dossier: PlayerDossier;
  disabled?: boolean;
  onSubmitAppeal: (payload: {
    playerId: string;
    caseCode: string;
    appellantName: string;
    evidenceUrl: string;
    rationale: string;
  }) => Promise<SubmittedAppeal>;
}

export function AppealForm({ dossier, disabled = false, onSubmitAppeal }: AppealFormProps) {
  const [values, setValues] = useState<AppealFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<Partial<Record<keyof AppealFormValues, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [latestRecord, setLatestRecord] = useState<SubmittedAppeal | null>(null);

  // Synchronous derived validation in render pass — zero useEffect waterfalls
  const errors = validateAppealForm(values, dossier.caseCode);
  const isValid = Object.keys(errors).length === 0;

  const handleChange = (name: keyof AppealFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (name: keyof AppealFormValues) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({
      appellantName: true,
      confirmCaseCode: true,
      evidenceUrl: true,
      rationale: true,
    });
    if (!isValid || disabled || submitting) return;

    setSubmitting(true);
    try {
      const record = await onSubmitAppeal({
        playerId: dossier.id,
        caseCode: dossier.caseCode,
        appellantName: values.appellantName.trim(),
        evidenceUrl: values.evidenceUrl.trim(),
        rationale: values.rationale.trim(),
      });
      setLatestRecord(record);
      setValues(INITIAL_VALUES);
      setTouched({});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="appeal-panel" aria-labelledby="appeal-form-heading">
      <h3 id="appeal-form-heading">Submit Formal Fair-Play Appeal</h3>
      <p className="appeal-panel__hint">
        Synchronous Context Validation Engine · Confirm case code{' '}
        <code>{dossier.caseCode}</code> to file.
      </p>

      <FormContext.Provider
        value={{ values, errors, touched, isValid, handleChange, handleBlur }}
      >
        <form className="appeal-form" onSubmit={handleSubmit} noValidate>
          <InputField
            name="appellantName"
            label="Appellant / Counsel Name"
            placeholder="e.g. Coach Nguyen"
          />
          <InputField
            name="confirmCaseCode"
            label={`Confirm Case Code (${dossier.caseCode})`}
            placeholder={dossier.caseCode}
          />
          <InputField
            name="evidenceUrl"
            label="Evidence Archive URL (HTTPS)"
            type="url"
            placeholder="https://evidence.esports-tribunal.org/replay-14"
          />
          <InputField
            name="rationale"
            label="Appeal Rationale (min 20 characters)"
            multiline
            placeholder="Summarize proportionality discrepancy and telemetry proof..."
          />

          <button
            type="submit"
            className="submit-btn"
            disabled={disabled || submitting}
          >
            {submitting ? 'Filing Appeal…' : 'Submit Appeal to Tribunal'}
          </button>
        </form>
      </FormContext.Provider>

      {latestRecord && (
        <ShowData
          title="Live Appeal Receipt (<ShowData /> Inspector)"
          data={{
            appealId: latestRecord.appealId,
            playerId: latestRecord.playerId,
            caseCode: latestRecord.caseCode,
            appellantName: latestRecord.appellantName,
            evidenceUrl: latestRecord.evidenceUrl,
            storage: latestRecord.persistedToApi ? 'MongoDB (Express API)' : 'Local Session',
            submittedAt: latestRecord.submittedAt,
          }}
        />
      )}
    </section>
  );
}
