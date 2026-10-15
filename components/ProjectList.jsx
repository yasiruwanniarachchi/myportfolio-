export default function ProjectList({ projects }) {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      {projects.map((project) => (
        <article
          key={project.title}
          className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-lg"
        >
          <img
            src={project.imageUrl}
            alt={project.title}
            className="h-56 w-full object-cover"
          />

          <div className="p-6">
            <h3 className="mb-3 text-2xl font-semibold">{project.title}</h3>
            <p className="mb-4 text-slate-300">{project.description}</p>

            <div className="mb-4 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex gap-4">
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-400"
                >
                  Live Demo
                </a>
              )}

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-white hover:border-slate-500"
                >
                  GitHub
                </a>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
