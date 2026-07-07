import { afterEach, describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import type { Task } from "../types/index.ts";
import TaskList from "../web/components/TaskList.tsx";

const createTask = (overrides: Partial<Task>): Task => ({
	id: "task-1",
	title: "Task",
	status: "To Do",
	assignee: [],
	labels: [],
	dependencies: [],
	createdDate: "2026-01-01",
	...overrides,
});

const tasksWithSubtasks: Task[] = [
	createTask({ id: "TASK-001", title: "First" }),
	createTask({ id: "TASK-002", title: "Second" }),
	createTask({ id: "TASK-003", title: "Third" }),
	createTask({ id: "TASK-003.01", title: "Third subtask one" }),
	createTask({ id: "TASK-003.02", title: "Third subtask two" }),
];

let activeRoot: Root | null = null;

const setupDom = (url = "http://localhost/tasks") => {
	const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url });
	(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
	globalThis.window = dom.window as unknown as Window & typeof globalThis;
	globalThis.document = dom.window.document as unknown as Document;
	globalThis.navigator = dom.window.navigator as unknown as Navigator;
	globalThis.localStorage = dom.window.localStorage as unknown as Storage;

	if (!window.matchMedia) {
		window.matchMedia = () =>
			({
				matches: false,
				media: "",
				onchange: null,
				addListener: () => {},
				removeListener: () => {},
				addEventListener: () => {},
				removeEventListener: () => {},
				dispatchEvent: () => false,
			}) as MediaQueryList;
	}
};

const renderTaskList = (tasks: Task[]): HTMLElement => {
	setupDom();
	const container = document.getElementById("root");
	expect(container).toBeTruthy();
	activeRoot = createRoot(container as HTMLElement);
	act(() => {
		activeRoot?.render(
			<BrowserRouter>
				<TaskList
					tasks={tasks}
					availableStatuses={["To Do", "In Progress", "Done"]}
					availableLabels={[]}
					availableMilestones={[]}
					milestoneEntities={[]}
					archivedMilestones={[]}
					onEditTask={() => {}}
					onNewTask={() => {}}
				/>
			</BrowserRouter>,
		);
	});
	return container as HTMLElement;
};

const getVisibleTaskIds = (container: HTMLElement): string[] =>
	Array.from(container.querySelectorAll("tbody td.font-mono")).map((cell) => cell.textContent?.trim() ?? "");

afterEach(() => {
	if (activeRoot) {
		act(() => {
			activeRoot?.unmount();
		});
		activeRoot = null;
	}
});

describe("Web All Tasks list sorting", () => {
	it("orders dotted subtask IDs hierarchically instead of by trailing digits", () => {
		const container = renderTaskList(tasksWithSubtasks);

		expect(getVisibleTaskIds(container)).toEqual([
			"TASK-003.02",
			"TASK-003.01",
			"TASK-003",
			"TASK-002",
			"TASK-001",
		]);
	});
});
