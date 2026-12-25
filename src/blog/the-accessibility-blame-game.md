---
title: "The Accessibility Blame Game: The Fallacy of the 'Lazy Developer'"
description: In the digital accessibility industry, a pervasive narrative persists - 'If only developers cared more about accessibility...'. But this narrative is unfair, and it misrepresents the real problem.
date: 2025-03-04
color: '#ff7a4d'
tags:
  - accessibility
image: /assets/images/blog/sloth.jpg
imageAlt: A sloth, sitting at their computer with a bored look, rendered in dark halftone over red
draft: false
---

As accessibility professionals, how often have you said or heard some version of "If only developers cared more about accessibility..."? This narrative is unfair, and it misrepresents the real problem. Products aren't inaccessible due to individual laziness, but due to organizational issues. Most accessibility issues originate in requirements, design, and organizational posture, but the onus tends to fall on the last person to touch the product. 

## The Agile Illusion: Scrumfall? Wagile?

![Ron Burgundy - By 'agile' you mean 'waterfall in sprints'?](/assets/images/blog/sprints.webp)

Lots of companies say they're agile. They have the stand-ups, the sprint planning, and the iterative design, and it all sounds great. In practice, it's often a waterfall project timeboxed into two-week sprints, with engineers still at the end of the line.

When it comes to accessibility, these "Wagile" processes break down even further. Organizations with low accessibility maturity, or compressed product deadlines, may produce product requirements like "As a user, I want WCAG 2.1 AA compliance," which tells a designer or a developer exactly nothing about what to build.

Imagine being a developer in this scenario. You're the last link in a chain where accessibility was an afterthought or wasn't properly planned for, and now, you're tasked with retrofitting accessibility into a nearly complete product.

What appears as "resistance" or "laziness" is often just the inevitable result of a broken process.

## Collective Responsibility

While developers often bear the brunt of accessibility criticisms, it's crucial to understand that accessibility shortfalls occur across the entire product development lifecycle. According to a case study from Deque, a staggering [67% of accessibility defects originate in the design phase](https://www.deque.com/blog/is-closing-the-web-accessibility-design-development-gap-a-bridge-too-far/#:~:text=But%2067%25%20of%20accessibility%20issues,do%20we%20cross%20that%20chasm?) - long before developers write a single line of code.

<figure class="light-bg">
<img src="/assets/images/blog/defects-by-phase.png" alt="DeQue chart, showing software development lifecycle, indicating 67% of accessibility defects originate in design.">
<figcaption>Deque case study indicating that the bulk of accessibility defects originate in design.</figcaption>
</figure>

Here's how it plays out with something common, like filtering a list of results:

1. **The product manager** writes, "As a user, I want to filter results." The story doesn't mention keyboards or screen readers.
2. **The designer** creates a custom dropdown that meets the requirements. The design doesn't show what it looks like with keyboard focus, or how it should behave.
3. **The developer** has to guess. Should a screen reader announce the selection? Should it say that the results changed? Where does focus go?

If the developer guesses wrong, a screen reader user can't filter the results. That's a filter that doesn't work, and it's a bug like any other.

Everyone in this process introduced an unintentional gap, leading to a product that excludes users. 

### Shifting from Reactive to Proactive Approaches

Most organizations remain frustratingly reactive when addressing accessibility, identifying and fixing issues only after development is underway, or worse, after product launch. The cost of this reactive approach is high. What might have been a simple design adjustment becomes an expensive, time-consuming retrofit. Read Karl Grove's [Understanding the cost of not being accessible](https://karlgroves.com/understanding-the-cost-of-not-being-accessible/), which takes a stab at breaking down the costs and ROI of accessibility.

A strategic approach involves integrating accessibility expertise throughout the entire development lifecycle, from leadership decision-making to implementation. Organizations that prioritize accessibility establish consistent practices across all roles, with accessibility experts guiding the process:

### 1. Product managers: write a requirement someone can build

Swap the WCAG line for what a person actually needs to do. Feel free to steal these:

- "As a keyboard-only user, I need to navigate the search filters using standard keyboard controls."
- "As a screen reader user, I need to be told when the search results update."

A developer can build to those, and a tester can say whether they pass. They also tell the designer that there's something to design, which the original story never did.

### 2. Designers: put the intent in the file

Note the heading levels, the focus order, the keyboard behavior, and what a screen reader should announce. A developer shouldn't have to ask. If you aren't sure of the answer, the design review is the right time to work it out. It's a lot cheaper to move a box in a design file than to rebuild a component.

### 3. Developers: ask before you guess

If the story or the design doesn't cover it, push back early. The question can be simple: "How should this work with a keyboard, and what should a screen reader say?" If nobody can answer, the work isn't ready to build.

### 4. Accessibility specialists: get involved before testing

If the first thing a team gets from us is a list of defects, we showed up too late. Join the design review, and teach each role what it needs. A product manager doesn't have to learn ARIA. They do have to write a clear requirement. Training only the developers just reinforces the idea that this is their problem.

It also helps to show up as a partner and not only as the reviewer. Teams ask more questions, and ask them sooner, when the answer isn't always a list of what they got wrong.

### 5. Leaders: make it part of the job

Put accessibility in the Definition of Ready and the Definition of Done. Give it time in the sprint, and recognize it in performance reviews. Celebrate it the way you'd celebrate any other technical win. If nobody measures it, people will figure out pretty quickly that it isn't a priority.

### 

### Tackling the whole problem

Implementing collective responsibility when we encounter an accessibility issue, rather than asking "why didn't the developer fix this?", we should examine the entire process that produced the failure.

Try this with something from your backlog. Pick one accessibility defect, like text that looks like a heading but isn't marked up as one, and ask these in order:

1. Did the requirements say anything about page structure?
2. Did the design mark which text was a heading, and at what level?
3. Did anyone walk through the design with the developer?
4. Does the team know why headings matter?
5. Was there time in the sprint to get it right?

The first "no" is where to start. If they're all "yes," then it may just be a coding mistake. Those happen too. Fix it and move on.

This won't catch everything, because no process does. It will help you stop fixing the same defect over and over.

So next time something fails, don't start with who built it. Start with where it first went wrong.

###
