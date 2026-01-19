"use client";

import { useMemo, useState } from "react";

type BuildType = "Underground" | "Aerial" | "Both";
type Parish = "Concordia" | "Catahoula" | "La Salle" | "Caldwell";
type PermitStatus = "Not Started" | "In Progress" | "Submitted" | "Approved";

type RouteInput = {
  parish: Parish;
  buildType: BuildType;
  workInPublicROW: boolean;
  touchesStateHighway: boolean;
  hddBore: boolean;
  openCut: boolean;
  shoulderWork: boolean;
  bridgeAttachment: boolean;
  trafficControl: boolean;
};

type Permit = {
  id: string;
  permitType: "DOTD Utility Permit" | "Parish ROW Permit" | "Advisory";
  jurisdiction: string;
  status: PermitStatus;
  checklist: string[];
};

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function generatePermits(route: RouteInput): Permit[] {
  const permits: Permit[] = [];

  // DOTD Permit (MVP rule)
  if (route.touchesStateHighway) {
    const checklist: string[] = [
      "DOTD utility/ROW permit application",
      "Vicinity map / route exhibit",
      "Typical section (UG/Aerial)",
      "Restoration notes",
    ];
    if (route.trafficControl) checklist.push("Traffic control plan (lane/shoulder impacts)");
    if (route.hddBore) checklist.push("HDD bore detail");
    if (route.openCut) checklist.push("Open-cut detail + restoration method");
    if (route.bridgeAttachment) checklist.push("Bridge attachment supplement (if applicable)");

    permits.push({
      id: uid(),
      permitType: "DOTD Utility Permit",
      jurisdiction: "DOTD District 58 (Chase, LA)",
      status: "Not Started",
      checklist,
    });
  }

  // Parish permit (MVP rule)
  if (route.workInPublicROW) {
    const checklist: string[] = [
      "Parish ROW permit form (if required)",
      "Route map / exhibit",
      "Typical section",
      "Restoration notes",
    ];
    if (route.hddBore) checklist.push("Bore detail (HDD)");
    if (route.openCut) checklist.push("Open-cut detail");
    permits.push({
      id: uid(),
      permitType: "Parish ROW Permit",
      jurisdiction: `${route.parish} Parish`,
      status: "Not Started",
      checklist,
    });
  }

  // Advisories
  const advisories: string[] = [];
  if (route.bridgeAttachment) advisories.push("Bridge attachment: verify DOTD supplement/requirements.");
  if (!route.workInPublicROW) advisories.push("Private property only: confirm no public ROW impacts.");

  if (advisories.length) {
    permits.push({
      id: uid(),
      permitType: "Advisory",
      jurisdiction: route.parish,
      status: "Not Started",
      checklist: advisories,
    });
  }

  return permits;
}

export default function Page() {
  const [projectName, setProjectName] = useState("Louisiana Fiber Project");
  const [route, setRoute] = useState<RouteInput>({
    parish: "Caldwell",
    buildType: "Underground",
    workInPublicROW: true,
    touchesStateHighway: true,
    hddBore: true,
    openCut: false,
    shoulderWork: false,
    bridgeAttachment: false,
    trafficControl: false,
  });

  const [permits, setPermits] = useState<Permit[]>([]);

  const summary = useMemo(() => {
    return {
      parish: route.parish,
      dotd: route.touchesStateHighway ? "Yes (District 58)" : "No",
      row: route.workInPublicROW ? "Yes" : "No",
      build: route.buildType,
    };
  }, [route]);

  function onGenerate() {
    setPermits(generatePermits(route));
  }

  function updateStatus(id: string, status: PermitStatus) {
    setPermits((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  }

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-semibold">PermitFlow Lite (MVP)</h1>
          <p className="text-sm md:text-base text-gray-600">
            Louisiana fiber/OSP permit generator + tracker (DOTD District 58 + parish ROW).
          </p>
        </header>

        <section className="rounded-2xl border bg-white p-5 md:p-6 shadow-sm space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Project name</label>
              <input
                className="mt-1 w-full rounded-xl border px-3 py-2"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Project name"
              />
            </div>

            <div className="rounded-xl border bg-gray-50 p-3">
              <div className="text-sm font-medium">Summary</div>
              <div className="text-sm text-gray-700 mt-1">
                Parish: <span className="font-medium">{summary.parish}</span> · DOTD:{" "}
                <span className="font-medium">{summary.dotd}</span> · Public ROW:{" "}
                <span className="font-medium">{summary.row}</span> · Build:{" "}
                <span className="font-medium">{summary.build}</span>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium">Parish</label>
              <select
                className="mt-1 w-full rounded-xl border px-3 py-2"
                value={route.parish}
                onChange={(e) => setRoute((r) => ({ ...r, parish: e.target.value as Parish }))}
              >
                <option>Concordia</option>
                <option>Catahoula</option>
                <option>La Salle</option>
                <option>Caldwell</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">Build type</label>
              <select
                className="mt-1 w-full rounded-xl border px-3 py-2"
                value={route.buildType}
                onChange={(e) => setRoute((r) => ({ ...r, buildType: e.target.value as BuildType }))}
              >
                <option>Underground</option>
                <option>Aerial</option>
                <option>Both</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={onGenerate}
                className="w-full rounded-xl bg-black text-white px-4 py-2 font-medium"
              >
                Generate Required Permits
              </button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={route.workInPublicROW}
                onChange={(e) => setRoute((r) => ({ ...r, workInPublicROW: e.target.checked }))}
              />
              <span className="text-sm">Work will occur within public right-of-way (ROW)</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={route.touchesStateHighway}
                onChange={(e) => setRoute((r) => ({ ...r, touchesStateHighway: e.target.checked }))}
              />
              <span className="text-sm">Route touches a state-maintained highway (DOTD)</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={route.hddBore}
                onChange={(e) => setRoute((r) => ({ ...r, hddBore: e.target.checked }))}
              />
              <span className="text-sm">HDD / Bore</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={route.openCut}
                onChange={(e) => setRoute((r) => ({ ...r, openCut: e.target.checked }))}
              />
              <span className="text-sm">Open cut</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={route.shoulderWork}
                onChange={(e) => setRoute((r) => ({ ...r, shoulderWork: e.target.checked }))}
              />
              <span className="text-sm">Shoulder or ditch work</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={route.bridgeAttachment}
                onChange={(e) => setRoute((r) => ({ ...r, bridgeAttachment: e.target.checked }))}
              />
              <span className="text-sm">Bridge attachment</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={route.trafficControl}
                onChange={(e) => setRoute((r) => ({ ...r, trafficControl: e.target.checked }))}
              />
              <span className="text-sm">Traffic control / lane closures</span>
            </label>
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-5 md:p-6 shadow-sm space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-semibold">Permit Tracker</h2>
            <div className="text-sm text-gray-600">Project: <span className="font-medium">{projectName}</span></div>
          </div>

          {permits.length === 0 ? (
            <p className="text-sm text-gray-600">
              No permits generated yet. Choose route details above and click <span className="font-medium">Generate Required Permits</span>.
            </p>
          ) : (
            <div className="grid gap-4">
              {permits.map((p) => (
                <div key={p.id} className="rounded-2xl border p-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                    <div>
                      <div className="text-base font-semibold">{p.permitType}</div>
                      <div className="text-sm text-gray-600">{p.jurisdiction}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Status</span>
                      <select
                        className="rounded-xl border px-3 py-2 text-sm"
                        value={p.status}
                        onChange={(e) => updateStatus(p.id, e.target.value as PermitStatus)}
                      >
                        <option>Not Started</option>
                        <option>In Progress</option>
                        <option>Submitted</option>
                        <option>Approved</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="text-sm font-medium">Required Submittals</div>
                    <ul className="mt-2 list-disc pl-5 text-sm text-gray-800 space-y-1">
                      {p.checklist.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="text-xs text-gray-500">
          MVP logic: DOTD permit when state highway is involved; parish permit when work is in public ROW; advisories for bridge/private-only.
        </footer>
      </div>
    </main>
  );
}
