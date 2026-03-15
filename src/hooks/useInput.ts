import { useEffect } from 'react';
import { InputManager } from '../utils/InputManager';
import { InputAction } from '../constants/types';

export function useInput(handler: (action: InputAction) => void) {
  useEffect(() => {
    const unsubscribe = InputManager.subscribe(handler);
    return unsubscribe;
  }, [handler]);
}
