export interface PromptItem {
  id: string;
  text: string;
  seeds: Array<{
    text: string;
    elapsedSeconds: number;
    stamp: string;
  }>;
}

export const PROMPTS: PromptItem[] = [
  {
    id: 'sounds-good',
    text: "What I actually mean when I reply 'Sounds good!'...",
    seeds: [
      { text: 'I did not read a single word of that email and I am hoping it resolves itself.', elapsedSeconds: 1.88, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'I hate this idea with every fiber of my being but I am too tired to argue.', elapsedSeconds: 2.41, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'Please stop messaging me, I have 4 tabs of panic open.', elapsedSeconds: 1.62, stamp: 'ZERO HESITATION // PURE IMPULSE' },
    ],
  },
  {
    id: 'awake-2am',
    text: "The honest reason I'm awake at 2:00 AM...",
    seeds: [
      { text: 'Replaying an awkward 4-second interaction from 2019 in 4K IMAX.', elapsedSeconds: 1.94, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Convinced my life will magically reset if I reorganize my notion workspace.', elapsedSeconds: 3.12, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'Scrolling X for no reason while pretending tomorrow me will handle it.', elapsedSeconds: 2.25, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'never-tweet-main',
    text: "One thing I'd never tweet on my main account...",
    seeds: [
      { text: 'Half the people I mutually hype up on here actually exhaust me.', elapsedSeconds: 2.09, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'I have no idea what I am doing with my career and I am winging every call.', elapsedSeconds: 1.77, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'I lurk my own old posts just to feel something.', elapsedSeconds: 3.44, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'secretly-faking',
    text: "What I'm secretly faking right now...",
    seeds: [
      { text: 'That I understand how taxes, health insurance, or adults work.', elapsedSeconds: 1.83, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Confidence on a project I started 48 hours ago.', elapsedSeconds: 2.67, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'Being chill about something that has been bothering me all week.', elapsedSeconds: 3.91, stamp: 'BEAT THE BUZZER // LAST-SECOND TRUTH' },
    ],
  },
  {
    id: 'quick-call',
    text: "What I actually think when someone says 'Let's hop on a quick call'...",
    seeds: [
      { text: 'This could have been a 2-sentence Slack message and you know it.', elapsedSeconds: 1.54, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'My entire afternoon is now ruined because of a 15-minute calendar block.', elapsedSeconds: 2.38, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'I am going to mute my mic and stare at the wall.', elapsedSeconds: 1.92, stamp: 'ZERO HESITATION // PURE IMPULSE' },
    ],
  },
  {
    id: 'side-project',
    text: "The real reason I haven't shipped my side project yet...",
    seeds: [
      { text: 'If I never launch it, nobody can tell me it sucks.', elapsedSeconds: 1.49, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'I spent 3 weeks picking a font and 0 hours building the actual product.', elapsedSeconds: 2.15, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'I keep refactoring the landing page instead of talking to a single user.', elapsedSeconds: 3.05, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'hows-it-going',
    text: "What I want to say when someone asks 'How's it going?'...",
    seeds: [
      { text: 'Holding it together with iced coffee and sheer delusion.', elapsedSeconds: 1.71, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Honestly? Weirdly tired and slightly behind on everything.', elapsedSeconds: 2.55, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'Better than yesterday, worse than I pretend.', elapsedSeconds: 1.98, stamp: 'ZERO HESITATION // PURE IMPULSE' },
    ],
  },
  {
    id: 'gatekept-opinion',
    text: 'My most gatekept opinion about the internet right now...',
    seeds: [
      { text: 'Everyone is performing productivity instead of actually making cool stuff.', elapsedSeconds: 2.33, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: '90% of viral threads are just recycled common sense with a hook.', elapsedSeconds: 1.85, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Bring back ugly personal websites and zero algorithms.', elapsedSeconds: 2.12, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'super-busy',
    text: "What I'm actually doing while saying 'I'm super busy'...",
    seeds: [
      { text: 'Lying face down on the floor recharging my social battery.', elapsedSeconds: 1.66, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Watching 40-minute video essays about niche drama from 2008.', elapsedSeconds: 2.48, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'Staring at my to-do list and doing literally none of it.', elapsedSeconds: 1.91, stamp: 'ZERO HESITATION // PURE IMPULSE' },
    ],
  },
  {
    id: 'dont-want-to-go',
    text: 'The excuse I use when I just don’t want to go...',
    seeds: [
      { text: '"Something came up last minute" — the something is my couch.', elapsedSeconds: 1.59, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'I blame traffic or a fake headache every single time.', elapsedSeconds: 2.27, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'I wait until 20 minutes before and say I am swamped with work.', elapsedSeconds: 2.84, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'unread-messages',
    text: 'Why I have 47 unread messages right now...',
    seeds: [
      { text: 'If I open them, I am legally obligated to reply.', elapsedSeconds: 1.61, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'I read them from the notification banner and then forgot for 6 days.', elapsedSeconds: 2.19, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'I need 3 business days to emotionally prepare for small talk.', elapsedSeconds: 2.75, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'imposter-syndrome',
    text: 'The dumbest thing I still feel like a fraud for...',
    seeds: [
      { text: 'Googling basic syntax I have used for 5 years.', elapsedSeconds: 1.74, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'People thinking I am organized because my calendar is color-coded.', elapsedSeconds: 2.89, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'Getting praised for something I did in 10 minutes of panic.', elapsedSeconds: 2.04, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'group-chat',
    text: 'What I really think about my main group chat...',
    seeds: [
      { text: 'It is 80% memes, 15% scheduling that never happens, 5% chaos.', elapsedSeconds: 2.18, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'I muted it in 2022 and only check when someone @s me.', elapsedSeconds: 1.95, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'I love them but nobody can make a decision to save their life.', elapsedSeconds: 2.63, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'money-habit',
    text: 'The stupidest thing I refuse to stop spending money on...',
    seeds: [
      { text: '$7 iced lattes because they are my emotional support beverage.', elapsedSeconds: 1.58, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Delivery fees that cost more than the actual food.', elapsedSeconds: 1.82, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Domains for ideas I will abandon by Sunday.', elapsedSeconds: 2.11, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'ai-confession',
    text: 'My most unfiltered confession about using AI...',
    seeds: [
      { text: 'I say please and thank you just in case.', elapsedSeconds: 1.44, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'It writes my polite emails because I would otherwise sound feral.', elapsedSeconds: 2.29, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'I ask it dumb questions I am embarrassed to ask coworkers.', elapsedSeconds: 2.03, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'sunday-scaries',
    text: 'What hits me hardest every Sunday night...',
    seeds: [
      { text: 'Realizing I rested for 0 minutes because I stressed about resting.', elapsedSeconds: 2.35, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'That I promised myself I would meal prep and ordered takeout again.', elapsedSeconds: 2.78, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'The dread of opening Slack at 9:00 AM sharp.', elapsedSeconds: 1.76, stamp: 'ZERO HESITATION // PURE IMPULSE' },
    ],
  },
  {
    id: 'dating-app',
    text: 'The real reason I keep deleting and redownloading apps...',
    seeds: [
      { text: 'Boredom at 11 PM followed by immediate regret at 11:05 PM.', elapsedSeconds: 1.89, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'I want connection without having to explain my job 14 times.', elapsedSeconds: 2.52, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'Dopamine hit of a match, zero energy to actually meet up.', elapsedSeconds: 2.14, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'linkedin-cringe',
    text: 'What I want to comment on every LinkedIn post...',
    seeds: [
      { text: 'You did not learn a leadership lesson from missing your flight.', elapsedSeconds: 1.91, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Please just say you got a new job without a 6-paragraph poem.', elapsedSeconds: 2.24, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'Blink twice if your company is making you post this.', elapsedSeconds: 1.68, stamp: 'ZERO HESITATION // PURE IMPULSE' },
    ],
  },
  {
    id: 'guilty-pleasure',
    text: 'Something I genuinely enjoy that people judge me for...',
    seeds: [
      { text: 'Trash reality TV because my brain needs zero-calorie entertainment.', elapsedSeconds: 2.08, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'Eating cereal at midnight straight out of a mixing bowl.', elapsedSeconds: 1.86, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Listening to the exact same song 40 times in a row.', elapsedSeconds: 1.73, stamp: 'ZERO HESITATION // PURE IMPULSE' },
    ],
  },
  {
    id: 'advice-i-ignore',
    text: 'The piece of good advice I completely ignore...',
    seeds: [
      { text: 'Put your phone in another room before bed.', elapsedSeconds: 1.52, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Drink water before coffee in the morning.', elapsedSeconds: 1.79, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Stop checking work messages after 6 PM.', elapsedSeconds: 2.01, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'petty-peeve',
    text: 'The tiniest thing that instantly ruins my mood...',
    seeds: [
      { text: 'Someone typing "..." for 3 minutes and then sending "k".', elapsedSeconds: 1.84, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Slow walkers taking up the entire sidewalk.', elapsedSeconds: 1.47, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'A meeting that starts with "Can everyone see my screen?" for 5 minutes.', elapsedSeconds: 2.46, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'hype-vs-reality',
    text: 'What I pretend to care about vs. what I actually care about...',
    seeds: [
      { text: 'Networking events vs. going home to my dog.', elapsedSeconds: 1.63, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Industry trends vs. whether I get a 3-day weekend.', elapsedSeconds: 2.07, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'Personal branding vs. literally just paying my rent in peace.', elapsedSeconds: 2.31, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'midnight-thought',
    text: 'A thought I only have when I am alone in the car...',
    seeds: [
      { text: 'I could just keep driving and start a bakery in another state.', elapsedSeconds: 1.97, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Everyone else seems to have a script I never got.', elapsedSeconds: 2.44, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'I am actually doing way better than I give myself credit for.', elapsedSeconds: 2.81, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'reply-guys',
    text: 'What I wish I could reply to unsolicited advice...',
    seeds: [
      { text: 'I asked for vibes, not a 12-step optimization framework.', elapsedSeconds: 1.93, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'Respectfully, I am going to do the exact opposite.', elapsedSeconds: 1.69, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'You are loud for someone who did not read the context.', elapsedSeconds: 2.22, stamp: 'RAW HONESTY // BARELY FILTERED' },
    ],
  },
  {
    id: 'one-truth',
    text: 'If I had to be 100% honest for the next 5 seconds...',
    seeds: [
      { text: 'I just want to make cool things with people I actually like.', elapsedSeconds: 1.87, stamp: 'ZERO HESITATION // PURE IMPULSE' },
      { text: 'I am proud of surviving a year I thought would break me.', elapsedSeconds: 2.39, stamp: 'RAW HONESTY // BARELY FILTERED' },
      { text: 'I care way more than I let on.', elapsedSeconds: 1.41, stamp: 'ZERO HESITATION // PURE IMPULSE' },
    ],
  },
];

export function getPromptById(id: string): PromptItem | undefined {
  return PROMPTS.find((p) => p.id === id);
}

export function getReflexStamp(elapsedSeconds: number, overthought: boolean): string {
  if (overthought) {
    return 'CAUGHT OVERTHINKING (5.00s+)';
  }
  if (elapsedSeconds < 2.0) {
    return 'ZERO HESITATION // PURE IMPULSE';
  }
  if (elapsedSeconds <= 3.75) {
    return 'RAW HONESTY // BARELY FILTERED';
  }
  return 'BEAT THE BUZZER // LAST-SECOND TRUTH';
}
