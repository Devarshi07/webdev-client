"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Module, { type CourseModule } from "./Module";
import ModulesControls from "./ModulesControls";
import * as client from "../../client";

export default function Modules() {
  const { cid } = useParams();
  const courseId = String(cid);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const fetchModules = async () => {
    setModules(await client.findModulesForCourse(courseId));
  };
  useEffect(() => {
    fetchModules();
  }, [courseId]);
  const onCreateModuleForCourse = async (moduleName: string) => {
    const newModule = await client.createModuleForCourse(courseId, {
      name: moduleName,
      course: courseId,
    });
    setModules([...modules, newModule]);
  };
  const onRemoveModule = async (moduleId: string) => {
    await client.deleteModule(moduleId);
    setModules(modules.filter((m) => m._id !== moduleId));
  };
  const editModule = (moduleId: string) => {
    setModules(modules.map((m) => (m._id === moduleId ? { ...m, editing: true } : m)));
  };
  const updateModule = (module: CourseModule) => {
    setModules(modules.map((m) => (m._id === module._id ? module : m)));
  };
  const onUpdateModule = async (module: CourseModule) => {
    await client.updateModule(module);
    setModules(modules.map((m) => (m._id === module._id ? module : m)));
  };
  return (
    <div>
      <ModulesControls addModule={onCreateModuleForCourse} />
      <ul id="wd-modules" className="m-0 list-none p-0">
        {modules.map((module) => (
          <Module
            key={module._id}
            module={module}
            updateModule={updateModule}
            onUpdateModule={onUpdateModule}
            editModule={editModule}
            deleteModule={onRemoveModule}
          />
        ))}
      </ul>
    </div>
  );
}
