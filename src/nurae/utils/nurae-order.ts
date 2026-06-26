import { ServerMessage } from '../types/nurae.models';

export const isMonotonic = (messages: readonly ServerMessage[]): boolean => {
  for (let index = 1; index < messages.length; index += 1) {
    if (messages[index - 1].counter >= messages[index].counter) {
      return false;
    }
  }

  return true;
};
