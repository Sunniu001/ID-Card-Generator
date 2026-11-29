import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import CardFront from './CardFront';
import CardBack from './CardBack';
import { TEMPLATE_WIDTH, TEMPLATE_HEIGHT } from '../../utils/constants';

/**
 * Off-screen high-resolution card renderer for PNG and PDF export.
 * Renders Front and Back at exact 1024x647 native template resolution.
 */
const CardRenderer = forwardRef(function CardRenderer(_, ref) {
  const [employee, setEmployee] = useState(null);
  const frontRef = useRef(null);
  const backRef = useRef(null);

  useImperativeHandle(ref, () => ({
    async renderEmployee(emp) {
      setEmployee(emp);
      // Wait two animation frames for React to commit the new employee props to DOM
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );
      return {
        frontElement: frontRef.current,
        backElement: backRef.current,
      };
    },
  }));

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: '-9999px',
        top: '0px',
        pointerEvents: 'none',
        zIndex: -1,
      }}
    >
      <div
        ref={frontRef}
        style={{ width: `${TEMPLATE_WIDTH}px`, height: `${TEMPLATE_HEIGHT}px` }}
      >
        <CardFront employee={employee} className="rounded-none border-0 shadow-none" />
      </div>
      <div
        ref={backRef}
        style={{ width: `${TEMPLATE_WIDTH}px`, height: `${TEMPLATE_HEIGHT}px` }}
      >
        <CardBack employee={employee} className="rounded-none border-0 shadow-none" />
      </div>
    </div>
  );
});

export default CardRenderer;

