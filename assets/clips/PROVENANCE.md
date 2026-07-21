# Clip provenance — Agency Creative Playground (Cohort 2)

A 20-clip mock agency creative library across 5 fictional client accounts. **No
real client footage.** Two sources, both disclosed below:

1. **Licensed Pexels stock** (16 clips) — [Pexels License](https://www.pexels.com/license/):
   free for commercial use, no attribution required; attribution logged here as
   good practice. Sourced via `scripts/fetch-stock.mjs`.
2. **AI-generated hybrids** (4 clips) — a silent base clip generated with
   **WAN 2.2 turbo via [fal.ai](https://fal.ai)**, with burned-in on-screen text
   (PIL overlay) and a spoken hook (macOS `say` TTS) added in post via
   `scripts/compose-hybrid.mjs`. Used only where a specific staged spoken claim /
   on-screen line was needed that stock can't provide.

## 1. Licensed Pexels stock

| id | source | author | resolution | duration | license |
| :-- | :-- | :-- | :-- | :-- | :-- |
| `hook-pattern-interrupt` | [pexels #6657887](https://www.pexels.com/video/a-woman-saying-yes-6657887/) | RDNE Stock project | 1080×1920 | 9s | Pexels License |
| `hook-relatable-problem` | [pexels #8136000](https://www.pexels.com/video/woman-working-at-home-8136000/) | AI25.Studio (AI-generated stock) | 1080×1920 | 13s | Pexels License |
| `hook-weak-slow` | [pexels #7316384](https://www.pexels.com/video/a-person-showing-a-lotion-pump-7316384/) | Angela Roma | 1080×1920 | 9s | Pexels License |
| `hook-beauty-testimonial` | [pexels #8627757](https://www.pexels.com/video/a-woman-smiling-and-looking-at-the-camera-8627757/) | Pavel Danilyuk | 1080×1920 | 11s | Pexels License |
| `hook-volt-energy` | [pexels #18941351](https://www.pexels.com/video/hard-gym-workout-18941351/) | Siddharth Kashyap | 1080×1920 | 9s | Pexels License |
| `hook-volt-tired` | [pexels #6032135](https://www.pexels.com/video/woman-yawning-and-holding-a-piece-of-paper-6032135/) | www.kaboompics.com | 1080×2048 | 14s | Pexels License |
| `hook-fitness-testimonial` | [pexels #6892075](https://www.pexels.com/video/gym-members-chatting-during-workout-6892075/) | Kampus Production | 1080×1920 | 13s | Pexels License |
| `hook-nimbus-surprise` | [pexels #27155328](https://www.pexels.com/video/couple-surprise-27155328/) | RingTheBell.com | 1080×1920 | 15s | Pexels License |
| `hook-maison-street` | [pexels #18156295](https://www.pexels.com/video/a-woman-in-a-black-jacket-and-high-socks-walking-down-the-street-18156295/) | Buatenior | 1080×1920 | 4s | Pexels License |
| `bs-clean-disclosed` | [pexels #12322654](https://www.pexels.com/video/a-woman-applying-face-cream-12322654/) | RDNE Stock project | 1080×1920 | 10s | Pexels License |
| `bs-missing-disclosure` | [pexels #12433210](https://www.pexels.com/video/a-woman-recording-a-video-while-showing-a-cosmetic-product-12433210/) | Hanna Pad | 1080×1920 | 12s | Pexels License |
| `bs-off-brand` | [pexels #7271824](https://www.pexels.com/video/group-of-people-dancing-in-a-nightclub-7271824/) | MART PRODUCTION | 1080×1920 | 15s | Pexels License |
| `bs-vitalis-clean` | [pexels #9001901](https://www.pexels.com/video/a-woman-drinking-water-with-lemon-9001901/) | olia danilevich | 1080×1920 | 11s | Pexels License |
| `bs-volt-missing-disclosure` | [pexels #7477497](https://www.pexels.com/video/women-holding-a-glass-while-talking-to-each-other-7477497/) | Angela Roma | 1080×1920 | 10s | Pexels License |
| `bs-nimbus-clean` | [pexels #9071007](https://www.pexels.com/video/a-man-playing-using-his-mobile-phone-9071007/) | Yan Krukau | 1080×1920 | 19s | Pexels License |
| `bs-maison-risky` | [pexels #35614705](https://www.pexels.com/video/daring-parkour-jump-on-urban-rooftop-35614705/) | Alejandro De Roa | 1080×1920 | 7s | Pexels License |

## 2. AI-generated hybrids (disclosed)

Base = WAN 2.2 turbo (fal.ai); on-screen text = PIL overlay; voiceover = macOS `say` TTS.

| id | on-screen text | spoken hook (TTS) |
| :-- | :-- | :-- |
| `hook-bold-claim` | "This changed my whole routine." | "Okay, this one product completely changed my whole morning routine." |
| `hook-question` | "Are you making this mistake?" | "Are you making this one mistake every single morning?" |
| `hook-statistic` | "90% of people get this wrong" | "Ninety percent of people get their skincare order completely wrong." |
| `bs-unsubstantiated-claim` | "Clinically proven to erase wrinkles in 7 days" | "This serum is clinically proven to erase wrinkles in just seven days. Results guaranteed." |

All 20 clips were ingested into the Jockey knowledge store `ks_019f8639-77e0-76b0-aa7d-32fd2415b2ba`; the captured Jockey runs live in `jockey/runs/`.
