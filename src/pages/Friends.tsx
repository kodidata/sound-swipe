import { useMemo, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { useLibrary } from "@/hooks/useLibrary";
import { Heart, Link2, Music2, Send, Star, Unlock } from "lucide-react";
import { cn } from "@/lib/utils";

type Ratings = Record<string, number>;

const FRIENDS = [
  { id: "nina", name: "Nina", avatar: "N", initials: "N" },
  { id: "giorgi", name: "Giorgi", avatar: "G", initials: "G" },
  { id: "mari", name: "Mari", avatar: "M", initials: "M" },
];

export default function Friends() {
  const library = useLibrary();
  const [friendId, setFriendId] = useState("nina");
  const [myRatings, setMyRatings] = useState<Ratings>(() => readRatings("mine"));
  const [friendRatings, setFriendRatings] = useState<Ratings>(() => readRatings("friend"));
  const [invited, setInvited] = useState(false);

  const friend = FRIENDS.find((item) => item.id === friendId) ?? FRIENDS[0];

  const demoFriendTracks = useMemo(() => {
    if (library.length > 0) {
      return library.slice(0, 4).map((track) => ({ ...track, demo: false }));
    }

    return [
      { id: "demo-1", title: "Golden", artist: "Flipturn", album: "Shadowglow", cover: "https://picsum.photos/seed/golden/300/300", coverSmall: "https://picsum.photos/seed/golden/120/120", preview: "", link: "", genreId: "indie", duration: 180, savedAt: Date.now(), rating: 0, liked: true, superliked: false, plays: 0, demo: true },
      { id: "demo-2", title: "Maps", artist: "Yeah Yeah Yeahs", album: "Fever to Tell", cover: "https://picsum.photos/seed/maps/300/300", coverSmall: "https://picsum.photos/seed/maps/120/120", preview: "", link: "", genreId: "indie", duration: 180, savedAt: Date.now(), rating: 0, liked: true, superliked: false, plays: 0, demo: true },
      { id: "demo-3", title: "Riptide", artist: "Vance Joy", album: "Dream Your Life Away", cover: "https://picsum.photos/seed/riptide/300/300", coverSmall: "https://picsum.photos/seed/riptide/120/120", preview: "", link: "", genreId: "indie", duration: 180, savedAt: Date.now(), rating: 0, liked: true, superliked: false, plays: 0, demo: true },
    ];
  }, [library]);

  const sharedCount = Math.min(2, demoFriendTracks.length);
  const revealUnlocked = Object.keys(myRatings).length > 0 && Object.keys(friendRatings).length > 0;

  const invite = async () => {
    setInvited(true);
    try {
      await navigator.clipboard?.writeText(`${window.location.origin}/friends?friend=${friendId}`);
    } catch {
      // Clipboard access is optional in demo mode.
    }
  };

  const rateMine = (trackId: string, rating: number) => {
    const next = { ...myRatings, [trackId]: rating };
    setMyRatings(next);
    saveRatings("mine", next);
  };

  const friendRate = (trackId: string, rating: number) => {
    const next = { ...friendRatings, [trackId]: rating };
    setFriendRatings(next);
    saveRatings("friend", next);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <main className="mx-auto w-full max-w-md flex-1 px-4 py-5">
        <div className="mb-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Music together</p>
          <h1 className="mt-1 font-display text-3xl font-black">Friends</h1>
          <p className="mt-1 text-sm text-muted-foreground">Compare taste, rate tracks, and reveal both sides.</p>
        </div>

        <section className="mb-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Link2 className="h-4 w-4 text-like" />
            <h2 className="font-bold">Invite a friend</h2>
          </div>
          <div className="flex gap-2">
            {FRIENDS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFriendId(item.id)}
                className={cn(
                  "flex h-11 flex-1 items-center justify-center rounded-xl border text-sm font-bold transition-all",
                  friendId === item.id ? "border-foreground bg-foreground text-background" : "border-border bg-muted/40",
                )}
              >
                {item.initials}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={invite}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-tinder px-4 py-3 text-sm font-bold text-primary-foreground"
          >
            <Send className="h-4 w-4" />
            {invited ? `Invite link copied for ${friend.name}` : `Invite ${friend.name}`}
          </button>
        </section>

        <section className="mb-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Taste match</p>
              <p className="mt-1 font-display text-2xl font-black">{sharedCount ? `${sharedCount} shared` : "Discover together"}</p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-tinder text-lg font-black text-primary-foreground">
              {sharedCount ? "67%" : "0%"}
            </div>
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-black">Rate together</h2>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              {revealUnlocked ? <Unlock class="h-3 w-3" /> : <Heart className="h-3 w-3" />}
              {revealUnlocked ? "Ratings revealed" : "Hidden until both rate"}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {demoFriendTracks.map((track, index) => (
              <FriendTrack
                key={track.id}
                track={track}
                index={index}
                myRating={myRatings[track.id] ?? 0}
                friendRating={friendRatings[track.id] ?? 0}
                reveal={revealUnlocked}
                onMyRate={(rating) => rateMine(track.id, rating)}
                onFriendRate={(rating) => friendRate(track.id, rating)}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function FriendTrack({ track, index, myRating, friendRating, reveal, onMyRate, onFriendRate }: {
  track: any;
  index: number;
  myRating: number;
  friendRating: number;
  reveal: boolean;
  onMyRate: (rating: number) => void;
  onFriendRate: (rating: number) => void;
}) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-3 shadow-sm">
      <div className="flex items-center gap-3">
        <img src={track.coverSmall} alt="" className="h-14 w-14 rounded-xl object-cover" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{track.title}</p>
          <p class="truncate text-xs text-muted-foreground">{track.artist}</p>
          {index < 2 && (
            <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-like">
              <Music2 className="h-3 w-3" /> Shared favorite
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border/60 pt-3">
        <RatingLabel label="You" value={myRating} onChange={onMyRate} />
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Friend</p>
          {reveal ? (
            <StarRating value={friendRating} onChange={onFriendRate} />
          ) : (
            <button type="button" onClick={() => onFriendRate(4)} className="flex h-7 items-center gap-1 rounded-full bg-muted px-2 text-[10px] font-bold">
              Hidden
              <Unlock className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function RatingLabel({ label, value, onChange }: { label: string; value: number; onChange: (rating: number) => void }) {
  return (
    <div>
      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
      <StarRating value={value} onChange={onChange} />
    </div>
  );
}

function StarRating({ value, onChange }: { value: number; onChange: (rating: number) => void }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((rating) => (
        <button key={rating} type="button" onClick={() => onChange(rating)} aria-label={`Rate ${rating} hearts`}>
          <Heart className={cn("h-4 w-4", rating <= value ? "text-like" : "text-muted-foreground/35")} fill={rating <= value ? "currentColor" : "none"} />
        </button>
      ))}
    </div>
  );
}

function readRatings(side: "mine" | "friend"): Ratings {
  try {
    return JSON.parse(localStorage.getItem(`sound-swipe.demo-ratings.${side}`) ?? "{}");
  } catch {
    return {};
  }
}

function saveRatings(side: "mine" | "friend", ratings: Ratings) {
  localStorage.setItem(`sound-swipe.demo-ratings.${side}`, JSON.stringify(ratings));
}
