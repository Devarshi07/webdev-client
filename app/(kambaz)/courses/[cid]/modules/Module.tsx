import Lesson from "./Lesson";
import ModuleControlButtons from "./ModuleControlButtons";
export type CourseModule = {
  _id: string;
  name: string;
  description: string;
  course: string;
  lessons?: {
    _id: string;
    name: string;
    description: string;
    module: string;
  }[];
  editing?: boolean;
};

export default function Module({
  module,
  updateModule,
  onUpdateModule,
  editModule,
  deleteModule,
  canManage = false,
}: {
  module: CourseModule;
  updateModule: (module: CourseModule) => void;
  onUpdateModule: (module: CourseModule) => void;
  editModule: (moduleId: string) => void;
  deleteModule: (moduleId: string) => void;
  canManage?: boolean;
}) {
  return (
    <li className="wd-module mb-5 overflow-hidden border border-neutral-400 p-0 text-xl">
      <div className="wd-title flex items-center justify-between bg-neutral-200 p-3 ps-2">
        {canManage && module.editing ? (
          <input
            className="w-1/2 rounded border border-neutral-300 px-2 py-1 text-base"
            defaultValue={module.name}
            onChange={(e) => updateModule({ ...module, name: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter")
                onUpdateModule({ ...module, editing: false });
            }}
          />
        ) : (
          <span>{module.name}</span>
        )}
        {canManage && (
          <ModuleControlButtons
            moduleId={module._id}
            deleteModule={deleteModule}
            editModule={editModule}
          />
        )}
      </div>
      <ul className="wd-lessons m-0 list-none p-0">
        {module.lessons?.map((lesson) => (
          <Lesson key={lesson._id} title={lesson.name} />
        ))}
      </ul>
    </li>
  );
}
