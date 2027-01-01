import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, X } from "lucide-react";
import type { KeyboardEvent } from "react";
import { areaFlows, flows, type FlowState } from "../../lib/flows";
import type { AnimationId, AreaId } from "../../lib/topics";

export function FlowControls({
  area,
  flow,
  canAnimate,
  show,
  seek,
  replay,
  toggle,
  close,
}: {
  area: AreaId;
  flow?: FlowState;
  canAnimate: boolean;
  show: (id: AnimationId) => void;
  seek: (step: number) => void;
  replay: () => void;
  toggle: () => void;
  close: () => void;
}) {
  const lesson = flow && flows[flow.id];

  function handleKeys(event: KeyboardEvent) {
    if (
      !flow ||
      !lesson ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    const { key } = event;
    if (key === "ArrowLeft") seek(flow.step - 1);
    else if (key === "ArrowRight") seek(flow.step + 1);
    else if (key.toLowerCase() === "r" && canAnimate) replay();
    else if (key === "Escape") close();
    else return;
    event.preventDefault();
  }

  return (
    <section
      className="flow-controls"
      aria-label="Flow playback"
      onKeyDown={handleKeys}
    >
      <h2>{area === "operations" ? "Team coordination" : "Trace a system"}</h2>
      <div className="flow-options">
        {areaFlows[area].map((id) => (
          <button
            key={id}
            type="button"
            className="inline-button flow-option"
            aria-pressed={flow?.id === id}
            onClick={() => show(id)}
          >
            <Play size={13} aria-hidden="true" />
            {flows[id].title}
          </button>
        ))}
      </div>
      {flow && lesson && (
        <div className="flow-step">
          <div className="flow-step-header">
            <span>
              Step {flow.step + 1} of {lesson.steps.length}
            </span>
            <button type="button" aria-label="Close flow" onClick={close}>
              <X size={15} aria-hidden="true" />
            </button>
          </div>
          <div
            role="group"
            aria-label="Flow steps"
            className="flow-step-selector"
          >
            {lesson.steps.map((step, index) => (
              <button
                key={step.title}
                type="button"
                aria-current={flow.step === index ? "step" : undefined}
                onClick={() => seek(index)}
              >
                {step.title}
              </button>
            ))}
          </div>
          <div className="flow-narration" aria-live="polite">
            <p key={flow.id + ":" + flow.step}>
              {lesson.steps[flow.step].summary}
            </p>
          </div>
          <div className="step-navigation">
            <button
              type="button"
              onClick={() => seek(flow.step - 1)}
              disabled={flow.step === 0}
            >
              <ArrowLeft size={14} aria-hidden="true" /> Previous
            </button>
            {canAnimate && (
              <div className="flow-transport">
                {flow.status !== "complete" && (
                  <button
                    type="button"
                    onClick={toggle}
                    aria-label={
                      flow.status === "playing"
                        ? "Pause animation"
                        : "Resume animation"
                    }
                  >
                    {flow.status === "playing" ? (
                      <Pause size={15} aria-hidden="true" />
                    ) : (
                      <Play size={15} aria-hidden="true" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={replay}
                  aria-label="Replay step"
                  title="Replay step (R)"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => seek(flow.step + 1)}
              disabled={flow.step === lesson.steps.length - 1}
            >
              Next <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
