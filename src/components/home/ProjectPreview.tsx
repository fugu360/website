import type { FC } from "react";
import { Globe } from "lucide-react";
import type { Project } from "@/data/projects";
import DerivativesPricingGraphic from "@/components/project-graphics/DerivativesPricingGraphic";
import BachelorarbeitGraphic from "@/components/project-graphics/BachelorarbeitGraphic";
import AgvSchedulingGraphic from "@/components/project-graphics/AgvSchedulingGraphic";
import MasterarbeitGraphic from "@/components/project-graphics/MasterarbeitGraphic";
import PortfolioWebsiteGraphic from "@/components/project-graphics/PortfolioWebsiteGraphic";

const graphics: Record<string, FC> = {
  "derivatives-pricing": DerivativesPricingGraphic,
  bachelorarbeit: BachelorarbeitGraphic,
  "agv-scheduling-dss": AgvSchedulingGraphic,
  masterarbeit: MasterarbeitGraphic,
  "portfolio-website": PortfolioWebsiteGraphic,
};

const containImage: Record<string, boolean> = {
  "aktives-portfoliomanagement": true,
  "auswirkung-der-trump-wahl": true,
};

export const Preview = ({ project, alt }: { project: Project; alt: string }) => {
  const Graphic = graphics[project.slug];
  if (project.previewImage) {
    const contain = containImage[project.slug];
    return (
      <img
        src={project.previewImage}
        alt={alt}
        className={`absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-[1.03] ${contain ? "object-contain p-4" : "object-cover"}`}
        loading="lazy"
      />
    );
  }
  if (Graphic) {
    return (
      <div className="absolute inset-0">
        <Graphic />
      </div>
    );
  }
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <Globe size={56} strokeWidth={1} className="text-foreground/30" />
    </div>
  );
};
