export function composeEventHandlers<E extends { defaultPrevented?: boolean }>(
  externalHandler?: (event: E) => void,
  internalHandler?: (event: E) => void,
): (event: E) => void {
  return (event: E) => {
    externalHandler?.(event);
    if (!event.defaultPrevented) {
      internalHandler?.(event);
    }
  };
}
