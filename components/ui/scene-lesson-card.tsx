import gsap from "gsap";
import { ArrowUpRight, X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import Markdown from "react-markdown";
import type { Topic } from "../../lib/catalog";

export function SceneLessonCard({
  topic,
  onClose,
  components,
  related,
}: {
  topic: Topic;
  onClose: () => void;
  components: { title: string; click: () => void }[];
  related: { title: string; click: () => void }[];
}) {
  const card = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const dialog = card.current;
    if (!dialog) return;
    dialog.showModal();
    title.current?.focus({ preventScroll: true });
    const heading = dialog.querySelector(".scene-lesson-heading");
    const entrance =
      heading && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? gsap.from(heading, {
            y: 6,
            opacity: 0,
            duration: 0.22,
            ease: "power2.out",
            clearProps: "opacity,transform",
          })
        : undefined;
    return () => {
      entrance?.revert();
      dialog.close();
    };
  }, []);

  function dismiss() {
    card.current?.close();
    onClose();
  }

  return (
    <dialog
      id="lesson"
      ref={card}
      className="scene-lesson-card"
      aria-labelledby="scene-lesson-title"
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
    >
      <header className="scene-lesson-heading">
        <h1 id="scene-lesson-title" tabIndex={-1} ref={title}>
          {topic.title}
        </h1>
        <button
          type="button"
          className="scene-lesson-close"
          aria-label="Close explanation"
          onClick={dismiss}
        >
          <X size={22} aria-hidden="true" />
        </button>
      </header>
      <div
        className="scene-lesson-body"
        tabIndex={0}
        role="region"
        aria-label="Lesson content"
      >
        <article className="scene-lesson-article">
          <p className="scene-lesson-summary">{topic.summary}</p>
          <div className="lesson-copy">
            <Markdown
              skipHtml
              components={{ h3: ({ children }) => <h2>{children}</h2> }}
            >
              {topic.markdown}
            </Markdown>
          </div>
          <p className="draft-note">
            Draft lesson · subject-matter review pending
          </p>
        </article>
        {(components.length > 0 || related.length > 0) && (
          <aside className="scene-lesson-links" aria-label="Explore more">
            {[
              { heading: "Components", links: components },
              { heading: "Related topics", links: related },
            ]
              .filter(({ links }) => links.length > 0)
              .map(({ heading, links }) => (
                <div className="scene-lesson-link-group" key={heading}>
                  <h2>{heading}</h2>
                  {links.map(({ title, click }) => (
                    <button
                      type="button"
                      key={title}
                      className="scene-lesson-link"
                      onClick={click}
                    >
                      {title}
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              ))}
          </aside>
        )}
      </div>
    </dialog>
  );
}
