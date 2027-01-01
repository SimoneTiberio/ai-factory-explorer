"use client";

import dynamic from "next/dynamic";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  CircleHelp,
  Layers,
  Moon,
  RotateCcw,
  Sun,
} from "lucide-react";
import {
  Component,
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import Markdown from "react-markdown";
import { layerAppearance } from "../../lib/appearance";
import {
  componentIds,
  componentsByLayer,
  groupFor,
  operationGroupIds,
  operationGroups,
  type OperationsGroup,
  type LayerId,
  layerIds,
  type AnimationId,
  type Catalog,
  type TopicId,
} from "../../lib/catalog";
import { flows, type FlowState } from "../../lib/flows";
import { activeArea, selectTopic, type Selection } from "../../lib/navigation";
import type { StageProps } from "../scene/factory-stage";
import { FlowControls } from "./flow-controls";
import { SceneLessonCard } from "./scene-lesson-card";

const Stage = dynamic(
  () => import("../scene/factory-stage").then((module) => module.FactoryStage),
  {
    ssr: false,
    loading: () => <p className="stage-message">Loading the factory scene…</p>,
  },
);

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(callback: () => void) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener("change", callback);
  return () => preference.removeEventListener("change", callback);
}

class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function TopicButton({
  id,
  catalog,
  active,
  onClick,
  onPreview,
}: {
  id: TopicId;
  catalog: Catalog;
  active?: boolean;
  onClick: () => void;
  onPreview?: (active: boolean) => void;
}) {
  const appearance =
    id in layerAppearance
      ? layerAppearance[id as keyof typeof layerAppearance]
      : layerAppearance.datacenter;
  const Icon = appearance.icon;
  return (
    <button
      className="topic-button"
      data-topic={id}
      aria-current={active ? "location" : undefined}
      onClick={onClick}
      onFocus={() => onPreview?.(true)}
      onBlur={() => onPreview?.(false)}
      onPointerEnter={() => onPreview?.(true)}
      onPointerLeave={(event) => {
        if (!event.currentTarget.matches(":focus-visible")) onPreview?.(false);
      }}
      style={{ "--topic": appearance.color } as CSSProperties}
    >
      <span className="topic-icon">
        <Icon size={17} aria-hidden="true" />
      </span>
      <span>{catalog[id].title}</span>
      <ChevronRight className="topic-chevron" size={15} aria-hidden="true" />
    </button>
  );
}

export function Explorer({ catalog }: { catalog: Catalog }) {
  const [selection, setSelection] = useState<Selection>({ kind: "overview" });
  const [theme, setTheme] = useState<"dark" | "light" | null>(null);
  const [cameraReset, setCameraReset] = useState(0);
  const [operationGroup, setOperationGroup] =
    useState<OperationsGroup>("teams");
  const [sceneUnavailable, setSceneUnavailable] = useState(false);
  const markSceneUnavailable = useCallback(() => setSceneUnavailable(true), []);
  const [flow, setFlow] = useState<FlowState>();
  const panel = useRef<HTMLElement>(null);
  const scene = useRef<HTMLElement>(null);
  const guideButton = useRef<HTMLButtonElement>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [previewLayer, setPreviewLayer] = useState<LayerId>();
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );

  const area = activeArea(selection);
  const canAnimate = !reducedMotion && !sceneUnavailable;
  const layer = area === "operations" ? undefined : area;
  const component =
    selection.kind === "component" ? selection.component : undefined;
  const sceneLesson = Boolean(area) && !sceneUnavailable;
  const traySelected = component === "gpu-server";
  const lessonOpen =
    sceneLesson && (showGuide || Boolean(component && !traySelected));
  const currentTopic = component ?? area;
  const topic = currentTopic && catalog[currentTopic];
  const accent = area ? layerAppearance[area].color : "#80aef8";
  const AreaIcon = area ? layerAppearance[area].icon : Layers;
  const areaComponents =
    area === "operations"
      ? operationGroups[operationGroup]
      : layer
        ? componentsByLayer[layer]
        : [];
  const areaTitle = area && catalog[area].title;
  const relatedTopics = (topic ? topic.related : []).filter(
    (id) =>
      (id !== "operations" || !layer) &&
      (component || !areaComponents.some((entry) => entry === id)),
  );

  function navigate(id?: TopicId) {
    setPreviewLayer(undefined);
    if (id === "operations") setOperationGroup("teams");
    else if (id) {
      const group = groupFor(id);
      if (group) setOperationGroup(group);
    }
    setShowGuide(false);
    setFlow(undefined);
    setSelection(id ? selectTopic(id) : { kind: "overview" });
    panel.current?.scrollTo(0, 0);
  }

  function closeSceneLesson() {
    setShowGuide(false);
    if (area && !traySelected) setSelection(selectTopic(area));
    const anchor =
      component && !traySelected
        ? scene.current?.querySelector<HTMLButtonElement>(
            `[data-component-label="${component}"]`,
          )
        : guideButton.current;
    (anchor ?? guideButton.current)?.focus({ preventScroll: true });
  }

  function showGroup(group: OperationsGroup) {
    setOperationGroup(group);
    setSelection({ kind: "operations" });
    setShowGuide(false);
    setFlow(undefined);
    panel.current?.scrollTo(0, 0);
  }

  function changeTheme() {
    const isLight = theme
      ? theme === "light"
      : window.matchMedia("(prefers-color-scheme: light)").matches;
    setTheme(isLight ? "dark" : "light");
  }

  function showFlow(id: AnimationId) {
    if (id === "handoff" && operationGroup !== "teams") {
      setOperationGroup("teams");
      setSelection({ kind: "operations" });
      panel.current?.scrollTo(0, 0);
    }

    setFlow((current) => ({
      id,
      step: current?.id === id ? current.step : 0,
      run: (current?.run ?? 0) + 1,
      status: canAnimate ? "playing" : "complete",
    }));
  }

  function seekFlow(step: number) {
    setFlow((current) => {
      if (!current || step < 0 || step >= flows[current.id].steps.length)
        return current;
      return {
        ...current,
        step,
        run: current.run + 1,
        status: canAnimate ? "playing" : "complete",
      };
    });
  }

  function toggleFlow() {
    setFlow((current) => {
      if (!current || current.status === "complete") return current;
      return {
        ...current,
        status: current.status === "playing" ? "paused" : "playing",
      };
    });
  }

  const finishFlow = useCallback((run: number) => {
    setFlow((current) =>
      current?.run === run && current.status === "playing"
        ? { ...current, status: "complete" }
        : current,
    );
  }, []);

  const flowControls = area && (
    <FlowControls
      area={area}
      flow={flow}
      show={showFlow}
      canAnimate={canAnimate}
      seek={seekFlow}
      replay={() => {
        if (flow) seekFlow(flow.step);
      }}
      toggle={toggleFlow}
      close={() => setFlow(undefined)}
    />
  );

  const operationsTabs = area === "operations" && (
    <div
      className="operation-groups"
      role="group"
      aria-label="Explore Operations"
    >
      {operationGroupIds.map((group) => (
        <button
          type="button"
          key={group}
          onClick={() => showGroup(group)}
          aria-pressed={operationGroup === group}
        >
          {group[0].toUpperCase() + group.slice(1)}
        </button>
      ))}
    </div>
  );

  const fallback = (
    <div className="scene-fallback">
      <p>3D is unavailable. Use the layer navigation to open the lessons.</p>
    </div>
  );

  return (
    <div
      className="explorer"
      data-view={area ? "detail" : "overview"}
      data-theme={theme ?? undefined}
      data-scene-lesson={sceneLesson}
      style={{ "--accent": accent } as CSSProperties}
    >
      <a
        className="skip-link"
        href={
          !area
            ? "#factory-visualization"
            : sceneLesson && !lessonOpen
              ? "#scene-component-guide"
              : "#lesson"
        }
      >
        {area ? "Skip to explanation" : "Skip to visualization"}
      </a>
      <header className="topbar">
        <span className="brand">
          <span className="brand-mark">
            <Layers size={20} aria-hidden="true" />
          </span>
          <span>AI Factory Explorer</span>
        </span>
        <button
          className="theme-button"
          type="button"
          onClick={changeTheme}
          aria-label="Switch color theme"
          title="Switch color theme"
        >
          <Sun className="sun-icon" size={17} aria-hidden="true" />
          <Moon className="moon-icon" size={17} aria-hidden="true" />
        </button>
      </header>
      <main className="workspace">
        <aside className="navigation">
          <nav aria-label="Factory layers">
            <button
              className="overview-button"
              aria-current={
                selection.kind === "overview" ? "location" : undefined
              }
              onClick={() => navigate()}
            >
              <Layers size={17} aria-hidden="true" /> Factory overview
            </button>

            <div className="navigation-list">
              {layerIds.map((id) => (
                <TopicButton
                  key={id}
                  id={id}
                  catalog={catalog}
                  active={layer === id}
                  onPreview={
                    area
                      ? undefined
                      : (active) => setPreviewLayer(active ? id : undefined)
                  }
                  onClick={() => navigate(id)}
                />
              ))}
            </div>
            <div className="operations-nav">
              <TopicButton
                id="operations"
                catalog={catalog}
                active={area === "operations"}
                onClick={() => navigate("operations")}
              />
            </div>
          </nav>
          {sceneLesson && (
            <div className="scene-side-tools">
              {operationsTabs}
              {flowControls}
            </div>
          )}
        </aside>
        <section
          id="factory-visualization"
          className="scene-region"
          tabIndex={-1}
          aria-label="Factory visualization"
          ref={scene}
        >
          <div className="scene-tools">
            {sceneLesson && (
              <button
                id="scene-component-guide"
                ref={guideButton}
                className="reset-button"
                type="button"
                aria-expanded={lessonOpen}
                aria-haspopup="dialog"
                onClick={() => setShowGuide(true)}
              >
                <BookOpen size={16} aria-hidden="true" />
                {traySelected ? "GPU lesson" : "Layer guide"}
              </button>
            )}
            {component && area && (!sceneLesson || traySelected) && (
              <nav aria-label="Breadcrumb" className="breadcrumbs">
                <button type="button" onClick={() => navigate(area)}>
                  {catalog[area].title}
                </button>
                <ChevronRight size={13} aria-hidden="true" />
                <span aria-current="page">{catalog[component].title}</span>
              </nav>
            )}
            {!sceneUnavailable && (
              <button
                className="reset-button"
                onClick={() => setCameraReset((value) => value + 1)}
              >
                <RotateCcw size={15} aria-hidden="true" /> Reset camera
              </button>
            )}
          </div>
          <div className="stage" data-testid="stage">
            <SceneBoundary fallback={fallback} onError={markSceneUnavailable}>
              {sceneUnavailable ? (
                fallback
              ) : (
                <Stage
                  selection={selection}
                  labels={
                    Object.fromEntries(
                      [...layerIds, "operations" as const].map((id) => [
                        id,
                        catalog[id].title,
                      ]),
                    ) as StageProps["labels"]
                  }
                  componentLabels={
                    Object.fromEntries(
                      componentIds.map((id) => {
                        const { title, sceneLabel } = catalog[id];
                        return [id, { title, short: sceneLabel ?? title }];
                      }),
                    ) as StageProps["componentLabels"]
                  }
                  operationGroup={operationGroup}
                  choose={navigate}
                  cameraReset={cameraReset}
                  reducedMotion={reducedMotion}
                  flow={flow}
                  previewLayer={previewLayer}
                  onFlowComplete={finishFlow}
                  onUnavailable={markSceneUnavailable}
                />
              )}
            </SceneBoundary>
          </div>
          {lessonOpen && topic && (
            <SceneLessonCard
              key={topic.id}
              topic={topic}
              onClose={closeSceneLesson}
              components={
                component
                  ? []
                  : areaComponents.map((id) => ({
                      title: catalog[id].title,
                      click: () => navigate(id),
                    }))
              }
              related={[
                ...relatedTopics.map((id) => ({
                  title: catalog[id].title,
                  click: () => navigate(id),
                })),
              ]}
            />
          )}
          {sceneLesson && !lessonOpen && (
            <h1 className="sr-only">{topic?.title}</h1>
          )}
          <p className="scene-caption">
            <CircleHelp size={15} aria-hidden="true" />
            {area
              ? sceneUnavailable
                ? "Select a component in the lesson panel."
                : component === "gpu-server" && !flow
                  ? "GB200 compute tray, top view. Select Compute to return to the rack."
                  : area === "software" || area === "workloads"
                    ? "Conceptual layout. Select a station or label to open its explanation."
                    : "Select equipment or a label to open its lesson."
              : "The layers group related ideas. Networking and Operations span the factory."}
          </p>
        </section>
        {!sceneLesson && topic && (
          <section
            id="lesson"
            className="lesson"
            aria-label="Contextual explanation"
            tabIndex={-1}
            ref={panel}
          >
            {topic && (
              <div className="lesson-heading" aria-live="polite">
                <span className="lesson-icon">
                  <AreaIcon size={24} aria-hidden="true" />
                </span>
                <h1>{topic.title}</h1>
                <p>{topic.summary}</p>
              </div>
            )}
            {operationsTabs}
            {flowControls}
            {topic && (
              <div className="lesson-copy">
                <Markdown skipHtml>{topic.markdown}</Markdown>
              </div>
            )}
            {area && (
              <>
                <div
                  className="component-list"
                  role="group"
                  aria-label={areaTitle + " component list"}
                >
                  <h2>
                    {area === "operations"
                      ? operationGroup
                      : areaTitle + " components"}
                  </h2>
                  {areaComponents.map((id) => (
                    <button
                      key={id}
                      aria-current={component === id ? "location" : undefined}
                      onClick={() => navigate(id)}
                    >
                      {catalog[id].title}
                      <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </>
            )}
            {relatedTopics.length > 0 && (
              <div className="related">
                <h2>Related topics</h2>
                {relatedTopics.map((id) => (
                  <button
                    className="inline-button"
                    key={id}
                    onClick={() => navigate(id)}
                  >
                    {catalog[id].title}
                  </button>
                ))}
              </div>
            )}
            {layer && (
              <button
                className="operations-link"
                type="button"
                onClick={() => navigate("operations")}
              >
                <span>Visit Operations</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            )}
            {topic && (
              <p className="draft-note">
                Draft lesson · subject-matter review pending
              </p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
