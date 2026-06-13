// Turns the current inference into a plain-language, second-person read for the
// "What do you think I'm struggling with?" control — so the learner can see, and
// then contest, what the system believes.

export function describeRead(inf) {
  const parts = [`engagement looks ${inf.engagement.state}`];
  if (inf.confusion.state !== 'low') parts.push(`I think there's ${inf.confusion.state} confusion`);
  if (inf.frustration.state !== 'low') parts.push(`frustration seems ${inf.frustration.state}`);
  parts.push(`and your intent reads as “${inf.intent.state}”`);

  const top = [inf.confusion, inf.frustration, inf.engagement].find((d) => d.state !== 'low')?.drivers?.[0];
  return `Right now I read you as — ${parts.join('; ')}.${top ? ` Mostly from: ${top}.` : ''}`;
}

export default describeRead;
