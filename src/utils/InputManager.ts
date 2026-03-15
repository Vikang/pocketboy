import { InputAction, Direction, ButtonType } from '../constants/types';

type InputHandler = (action: InputAction) => void;

class InputManagerClass {
  private handlers: Set<InputHandler> = new Set();

  subscribe(handler: InputHandler): () => void {
    this.handlers.add(handler);
    return () => {
      this.handlers.delete(handler);
    };
  }

  emitDpad(direction: Direction) {
    const action: InputAction = { type: 'dpad', direction };
    this.handlers.forEach((h) => h(action));
  }

  emitButton(button: ButtonType) {
    const action: InputAction = { type: 'button', button };
    this.handlers.forEach((h) => h(action));
  }
}

export const InputManager = new InputManagerClass();
