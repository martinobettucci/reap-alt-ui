import { useForm, UseFormProps, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

export const useZodForm = <Schema extends z.ZodTypeAny>(
  schema: Schema,
  options?: Omit<UseFormProps<z.infer<Schema>>, 'resolver'>
): UseFormReturn<z.infer<Schema>> => {
  return useForm<z.infer<Schema>>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    ...options
  });
};
