import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import PageLayout from "@/components/layout/PageLayout";
import PageHero from "@/components/shared/PageHero";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Clock, ExternalLink, Facebook, MessageCircle, PlayCircle, Radio, Youtube } from "lucide-react";

type StreamRecord = {
  id: string;
  title: string | null;
  platform: string | null;
  stream_url: string | null;
  status: string | null;
  scheduled_time: string | null;
};

type YouTubeDetails = { videoId?: string; channelId?: string; channelHandle?: string };

export const getYouTubeDetails = (streamUrl: string | null | undefined): YouTubeDetails | null => {
  if (!streamUrl) return null;
  try {
    const url = new URL(streamUrl);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (!["youtube.com", "m.youtube.com", "youtu.be", "youtube-nocookie.com"].includes(host)) return null;

    const videoId = host === "youtu.be"
      ? url.pathname.split("/").filter(Boolean)[0]
      : url.searchParams.get("v") ?? url.pathname.match(/\/(?:embed|live|shorts)\/([^/?]+)/)?.[1];
    if (videoId && /^[\w-]{11}$/.test(videoId)) return { videoId };

    const channelId = url.pathname.match(/\/channel\/(UC[\w-]{22})(?:\/|$)/)?.[1];
    if (channelId) return { channelId };

    const channelHandle = url.pathname.match(/^\/@([\w.-]+)(?:\/|$)/)?.[1];
    return channelHandle ? { channelHandle } : null;
  } catch {
    return null;
  }
};

const getYouTubeLiveUrl = (details: YouTubeDetails | null) => {
  if (details?.videoId) return `https://www.youtube.com/watch?v=${details.videoId}`;
  if (details?.channelId) return `https://www.youtube.com/channel/${details.channelId}/live`;
  if (details?.channelHandle) return `https://www.youtube.com/@${details.channelHandle}/live`;
  return null;
};

const getYouTubeChannelUrl = (details: YouTubeDetails | null) => {
  if (details?.channelId) return `https://www.youtube.com/channel/${details.channelId}`;
  if (details?.channelHandle) return `https://www.youtube.com/@${details.channelHandle}`;
  return null;
};

const getEmbedUrl = (stream: StreamRecord) => {
  if (!stream.stream_url) return null;
  if (stream.platform?.toLowerCase() === "youtube") {
    const details = getYouTubeDetails(stream.stream_url);
    if (details?.videoId) return `https://www.youtube-nocookie.com/embed/${details.videoId}?rel=0&playsinline=1`;
    if (details?.channelId) return `https://www.youtube.com/embed/live_stream?channel=${details.channelId}`;
    return null;
  }
  if (stream.platform?.toLowerCase() === "facebook") {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(stream.stream_url)}&autoplay=false`;
  }
  return null;
};

const LiveStream = () => {
  const [streams, setStreams] = useState<StreamRecord[]>([]);
  const [activeStream, setActiveStream] = useState<StreamRecord | null>(null);

  useEffect(() => {
    let mounted = true;
    supabase
      .from("live_streams")
      .select("id, title, platform, stream_url, status, scheduled_time")
      .order("scheduled_time", { ascending: false })
      .then(({ data }) => {
        if (!mounted) return;
        const records = (data ?? []) as StreamRecord[];
        const preferredBroadcast = (first: StreamRecord, second: StreamRecord) =>
          Number(Boolean(getYouTubeDetails(second.stream_url)?.videoId)) -
          Number(Boolean(getYouTubeDetails(first.stream_url)?.videoId));
        const liveStreams = records
          .filter((stream) => stream.status === "live")
          .sort(preferredBroadcast);
        const scheduledStreams = records
          .filter((stream) => stream.status === "scheduled")
          .sort((first, second) => Date.parse(first.scheduled_time ?? "") - Date.parse(second.scheduled_time ?? ""));
        const channelStream = records.find((stream) => {
          if (stream.platform?.toLowerCase() !== "youtube") return false;
          const details = getYouTubeDetails(stream.stream_url);
          return Boolean(details?.channelId || details?.channelHandle);
        });
        setStreams(records);
        setActiveStream(
          liveStreams[0] ??
          scheduledStreams.find((stream) => Boolean(getYouTubeDetails(stream.stream_url)?.videoId)) ??
          scheduledStreams[0] ??
          channelStream ??
          null,
        );
      });
    return () => {
      mounted = false;
    };
  }, []);

  const embedUrl = activeStream ? getEmbedUrl(activeStream) : null;
  const youtubeDetails = activeStream?.platform?.toLowerCase() === "youtube"
    ? getYouTubeDetails(activeStream.stream_url)
    : null;
  const channelStream = streams.find((stream) => {
    if (stream.platform?.toLowerCase() !== "youtube") return false;
    const details = getYouTubeDetails(stream.stream_url);
    return Boolean(details?.channelId || details?.channelHandle);
  });
  const channelDetails = channelStream ? getYouTubeDetails(channelStream.stream_url) : null;
  const youtubeWatchUrl = activeStream?.platform?.toLowerCase() === "youtube"
    ? getYouTubeLiveUrl(youtubeDetails)
    : null;
  const youtubeChannelUrl = getYouTubeChannelUrl(channelDetails);
  const youtubeChatUrl = youtubeDetails?.videoId
    ? `https://www.youtube.com/live_chat?v=${youtubeDetails.videoId}&embed_domain=${window.location.hostname}`
    : null;
  const isLive = activeStream?.status === "live";
  const endedStreams = streams.filter((stream) => stream.status === "ended");
  const nextScheduledStream = streams
    .filter((stream) => stream.status === "scheduled" && stream.scheduled_time)
    .sort((first, second) => Date.parse(first.scheduled_time ?? "") - Date.parse(second.scheduled_time ?? ""))[0];

  return (
    <PageLayout>
      <PageHero title="Live Stream" subtitle="Join our worship services from anywhere in the world" />
      <section className="bg-background py-12">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-6xl">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
              <div className="min-w-0">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{activeStream?.title || "Sunday Worship"}</p>
                    <h2 className="font-display text-2xl font-semibold text-foreground">
                      {isLive ? "We’re live" : activeStream?.status === "ended" ? "Service replay" : "Next worship service"}
                    </h2>
                  </div>
                  {isLive && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-destructive/10 px-3 py-1 text-sm font-semibold text-destructive">
                      <span className="h-2 w-2 rounded-full bg-destructive" /> LIVE
                    </span>
                  )}
                </div>

                <div className="overflow-hidden rounded-lg bg-primary shadow-deep">
                  <div className="aspect-video">
                    {embedUrl ? (
                      <iframe
                        src={embedUrl}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                        title={activeStream?.title || "DLCF FUW Sunday Worship live stream"}
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center px-6 text-center text-primary-foreground">
                        <Radio className="mb-4 h-12 w-12 text-accent" />
                        <h3 className="font-display text-xl font-semibold">
                          {activeStream?.platform?.toLowerCase() === "youtube"
                            ? "Open the YouTube stream"
                            : activeStream ? "Stream player unavailable" : "Sunday Worship broadcasts"}
                        </h3>
                        <p className="mt-2 max-w-md text-sm text-primary-foreground/75">
                          {activeStream?.platform?.toLowerCase() === "youtube"
                            ? "This channel link opens on YouTube. Add a specific Sunday broadcast link for an embedded player and live chat."
                            : activeStream
                              ? "This stream cannot be embedded here. Open it on its platform to watch."
                              : "The live player will appear here when a YouTube stream is scheduled or live."}
                        </p>
                        {nextScheduledStream?.scheduled_time && (
                          <div className="mt-5 inline-flex items-center gap-2 rounded-md bg-accent/15 px-3 py-2 text-sm text-accent">
                            <Clock className="h-4 w-4" />
                            Next: {new Date(nextScheduledStream.scheduled_time).toLocaleString()}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  {youtubeWatchUrl && (youtubeDetails?.videoId || youtubeWatchUrl !== youtubeChannelUrl) && (
                    <Button asChild>
                      <a href={youtubeWatchUrl} target="_blank" rel="noreferrer">
                        <Youtube /> {youtubeDetails?.videoId ? activeStream?.status === "ended" ? "Watch replay on YouTube" : "Watch on YouTube" : "Watch live on YouTube"} <ExternalLink />
                      </a>
                    </Button>
                  )}
                  {youtubeChannelUrl && (
                    <Button asChild variant="outline">
                      <a href={youtubeChannelUrl} target="_blank" rel="noreferrer"><Youtube /> DLCF FUW channel <ExternalLink /></a>
                    </Button>
                  )}
                  {activeStream?.platform?.toLowerCase() === "facebook" && activeStream.stream_url && (
                    <Button asChild variant="outline">
                      <a href={activeStream.stream_url} target="_blank" rel="noreferrer"><Facebook /> Watch on Facebook <ExternalLink /></a>
                    </Button>
                  )}
                </div>
              </div>

              <aside className="min-w-0 border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="h-5 w-5 text-accent" />
                    <h3 className="font-display text-lg font-semibold text-foreground">{isLive ? "Live Chat" : "Chat & replay"}</h3>
                  </div>
                  {youtubeChatUrl && (
                    <Button asChild variant="ghost" size="icon" aria-label="Open YouTube chat in a new tab" title="Open YouTube chat">
                      <a href={youtubeChatUrl} target="_blank" rel="noreferrer"><ExternalLink /></a>
                    </Button>
                  )}
                </div>
                <div className="mt-4 min-h-72 overflow-hidden rounded-lg border border-border bg-muted">
                  {youtubeChatUrl && isLive ? (
                    <iframe src={youtubeChatUrl} className="h-80 w-full" title="YouTube live chat" />
                  ) : (
                    <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                      <MessageCircle className="mb-3 h-8 w-8 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        {activeStream?.status === "ended" && youtubeDetails?.videoId
                          ? "Open the YouTube replay to view its saved chat when available."
                          : "YouTube chat will be available here while the broadcast is live."}
                      </p>
                      {youtubeWatchUrl && activeStream?.status === "ended" && (
                        <Button asChild variant="outline" className="mt-4">
                          <a href={youtubeWatchUrl} target="_blank" rel="noreferrer">Open replay <ExternalLink /></a>
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </aside>
            </div>

            <div className="mt-12 border-t border-border pt-8">
              <div className="mb-5 flex items-center gap-2">
                <Clock className="h-5 w-5 text-accent" />
                <h3 className="font-display text-xl font-semibold text-foreground">Service replays</h3>
              </div>
              <div className="divide-y divide-border border-y border-border">
                {endedStreams.map((stream) => {
                  const replayDetails = getYouTubeDetails(stream.stream_url);
                  const replayUrl = replayDetails?.videoId
                    ? `https://www.youtube.com/watch?v=${replayDetails.videoId}`
                    : stream.stream_url;
                  return (
                    <div key={stream.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{stream.title || "Worship service"}</p>
                        {stream.scheduled_time && <p className="mt-1 text-sm text-muted-foreground">{new Date(stream.scheduled_time).toLocaleDateString()}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => setActiveStream(stream)}><PlayCircle /> Play here</Button>
                        {replayUrl && stream.platform?.toLowerCase() === "youtube" && (
                          <Button asChild variant="ghost" size="icon" aria-label={`Open ${stream.title || "replay"} on YouTube`} title="Open on YouTube">
                            <a href={replayUrl} target="_blank" rel="noreferrer"><ExternalLink /></a>
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {endedStreams.length === 0 && <p className="py-6 text-sm text-muted-foreground">No service replays are available yet.</p>}
              </div>
              <div className="mt-8 flex items-center justify-between gap-4 rounded-md bg-muted px-4 py-4">
                <p className="text-sm text-muted-foreground">Stream setup</p>
                <Button asChild variant="outline" size="sm"><Link to="/admin">Manage streams</Link></Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </PageLayout>
  );
};

export default LiveStream;
