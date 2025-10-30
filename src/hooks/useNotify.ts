import { useNotificationContext } from '../providers/NotificationProvider';

export const useNotify = () => {
  const context = useNotificationContext();
  return context;
};
