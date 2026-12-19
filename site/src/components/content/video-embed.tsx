import { ExternalLinkIcon, PlayCircleIcon } from "lucide-react";
import { youTubeEmbedUrl, youTubeWatchUrl, type Video } from "@/domain/shared/values";
import { cn } from "@/lib/utils";

/** Vídeo de canal oficial, incorporado sem cookies, com crédito e link para o original. */
export function VideoEmbed({ video, title }: { video: Video; title: string }) {
  return (
    <figure className="glass overflow-hidden rounded-2xl">
      <div className={cn("relative mx-auto bg-black", video.isVertical ? "aspect-[9/16] max-h-[38rem]" : "aspect-video")}>
        <iframe
          src={youTubeEmbedUrl(video)}
          title={title}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 size-full"
        />
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 p-4 text-sm">
        <PlayCircleIcon className="size-4 text-shu-500" aria-hidden />
        <span className="text-muted-foreground">{video.caption}</span>
        <a
          href={youTubeWatchUrl(video)}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1 text-xs font-medium hover:text-shu-600 dark:hover:text-shu-400"
        >
          {video.channel}
          <ExternalLinkIcon className="size-3" aria-hidden />
        </a>
      </figcaption>
    </figure>
  );
}
