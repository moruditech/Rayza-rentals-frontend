import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import type { EditorValues } from './form';

export interface StepProps {
  register: UseFormRegister<EditorValues>;
  errors: FieldErrors<EditorValues>;
}
