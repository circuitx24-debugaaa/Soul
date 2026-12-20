// Easy-edit defaults. You can also change text and add photos from the in-page "Edit" button.
// To ship media with the site, put files in /media and list them here.
window.CONFIG = {
  date: "",                       // anniversary date, e.g. "2025-12-19"
  songTitle: "",                  // optional; the HTML default is "Our Song"
  music: "",                      // background music for the whole experience, e.g. "media/background.mp3"
  voice: "",                      // e.g. "media/his-voice.mp3"
  song: "",                       // e.g. "media/our-song.mp3"
  // Leave this empty to auto-load media/photos/photo1.jpg ... photo12.jpg (see index.html).
  // Or list your own photos here instead:
  photos: [
    // {src:"media/photo1.jpg", caption:"Our first trip", date:"Jan 2026"},
    // {src:"media/photo2.jpg", caption:"That sunset",    date:"Mar 2026"},
  ],
  secret: "Of every star I have ever seen, you are the one I would find in the dark.",
  letter: "My love,\n\nA year ago, our two little worlds began to orbit each other.\nSince then, every ordinary day has felt like a small miracle.\n\nThank you for your patience, your laughter and your light.\nI would choose you in every universe.\n\nForever yours,\nKaviarasan",
  reasons: [
    "Your smile makes every room feel warmer.",
    "You listen with your whole heart.",
    "You make ordinary days feel special.",
    "Your laugh is my favourite sound.",
    "You are brave, kind and endlessly you.",
    "With you, home is a person."
  ],
  future: ["Many more anniversaries together.", "Journeys to places we have only dreamed of.", "A home full of laughter and light.", "Growing old, still choosing each other."],
  memories: [
    {title: "Our first conversation", date: "", text: "Two strangers, one conversation, and the start of everything."},
    {title: "The first special moment", date: "", text: "The moment I knew something had changed."},
    {title: "A memorable day", date: "", text: "A day I would live again and again."},
    {title: "Our favourite memory", date: "", text: "The one we both smile about."},
    {title: "Our dreams for the future", date: "", text: "Everything we are still going to do together."}
  ]
};
