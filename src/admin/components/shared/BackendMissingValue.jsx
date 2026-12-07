import { displayBackendValue } from '../../types/backend';
import styles from './BackendMissingValue.module.css';

const EMPTY_CELL_TEXT = '—';

/**
 * Renders a backend-mapped field. When the API does not return the value,
 * the cell shows a plain dash instead of a gap message.
 */
function BackendMissingValue({ field, multiline = false, testId }) {
  const isMissing =
    field?.backendStatus !== 'ok' ||
    field?.value === null ||
    field?.value === undefined ||
    field?.value === '';
  const text = isMissing ? EMPTY_CELL_TEXT : displayBackendValue(field);

  return (
    <span
      className={styles.value}
      data-testid={testId}
      data-backend-status={field?.backendStatus || 'missing'}
      style={multiline ? { whiteSpace: 'pre-line' } : undefined}
    >
      {text}
    </span>
  );
}

export default BackendMissingValue;
