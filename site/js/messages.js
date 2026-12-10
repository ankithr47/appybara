/*
  Everything she reads lives here. Edit freely.

  messages[]:
    character  which crochet friend holds the card (see js/characters.js)
    label      the little sewn tag at the bottom of the card
    title      the handwritten heading
    body       one string per paragraph
    image      optional: path to a transparent PNG/WebP to use instead of the
               drawn character, e.g. "assets/characters/capybara.webp"
*/
window.LETTER = {
  intro: {
    siteName: "A little reminder of how much I love you",
    title: "For my favourite person in the whole world.",
    subtitle:
      "There are a few things I want you to know, so I've asked some little friends to help me tell you.",
    button: "Open my little letter",
  },

  messages: [
    {
      character: "capybara",
      label: "positive capybara",
      title: "Anky's really sorry, Appy.",
      body: [
        "He knows that sometimes he messes up. He knows he can make the wrong choices, and sometimes those choices end up hurting you. It really makes him sad, he knows you deserve better than that, and he's genuinely sorry.",
      ],
    },
    {
      character: "pineapple",
      label: "positive pineapple",
      title: "You deserve Anky's time and attention.",
      body: [
        "Over the past month, Anky's been working hard, but because of it he stopped giving you all that you deserve. Being busy isn't an excuse for that.",
        "He's sorry he hasn't been looking after you the way he should have.",
      ],
    },
    {
      character: "potato",
      label: "positive potato",
      title: "You should never have to question how much Anky cares.",
      body: [
        "He genuinely cares about you so much. But he knows that caring about someone and actually making them feel cared for are two different things.",
        "He wants to do a better job of making you feel loved, appreciated and important to him.",
      ],
    },
    {
      character: "duck",
      label: "positive duck",
      title: "Anky's sorry about yesterday.",
      body: [
        "You two have already spoken about what you need from him when you're upset, and he knows you've taken the time to explain it to him.",
        "Yesterday, he got it wrong. He's sorry that he didn't respond in the way you needed him to.",
      ],
    },
    {
      character: "frog",
      label: "positive frog",
      title: "Anky understands why it hurts.",
      body: [
        "He knows this isn't the first time he's made a similar mistake, and he understands why that might make you feel like he's not someone you can always come to when you're upset.",
        "He doesn't blame you for feeling that way. It's something he needs to work on.",
      ],
    },
    {
      character: "avocado",
      label: "positive avocado",
      title: "Your feelings matter to Anky.",
      body: [
        "When you're angry, stressed, worried or overwhelmed, he doesn't want to make things harder for you.",
        "He wants to listen to you, understand how you're feeling and give you the kind of support you actually need.",
      ],
    },
    {
      character: "strawberry",
      label: "positive strawberry",
      title: "Anky wants to be your safe place.",
      body: [
        "He wants to be someone you can vent to, someone you can talk to about absolutely anything, and someone you can be completely yourself around.",
        "Someone who makes you feel heard, understood and supported, without making you feel judged.",
      ],
    },
    {
      character: "turtle",
      label: "positive turtle",
      title: "You don't have to carry everything alone.",
      body: [
        "When you've got a million things running through your head, whether you're angry, stressed, worried or upset, Anky wants to be the person who helps quieten the noise.",
        "Someone who makes your day feel a little lighter, rather than adding to everything you're already dealing with.",
      ],
    },
    {
      character: "bunny",
      label: "positive bunny",
      title: "Anky knows he's not quite there yet.",
      body: [
        "Sometimes he misreads situations. Sometimes he reacts in the wrong way.",
        "He knows his good intentions don't undo the times where he made you feel bad, and he wants to take responsibility for that.",
      ],
    },
    {
      character: "octopus",
      label: "positive octopus",
      title: "Anky wants to show you, not just tell you.",
      body: [
        "He knows that we all live in the present, and that promising to be better in the future isn't enough.",
        "He wants to make more time for you, be more present with you, and show you through his actions how much you mean to him.",
      ],
    },
    {
      character: "willy",
      label: "positive penis",
      title: "A little reminder from a little friend",
      body: [
        "Your boyfriend can be a bit of an idiot sometimes.",
        "But you're incredibly loved by him, and he now knows what he has to do to win you back.",
        "He wants to grow, and grow a lot more than I can! ♡",
      ],
    },
    {
      character: "teddy",
      label: "positive teddy",
      title: "You don't have to be okay straight away.",
      body: [
        "Anky doesn't expect this little website to magically make you feel better, and he doesn't want you to feel like you have to forgive him just because he made it.",
        "He wants to earn your trust by being consistent, listening to you and actually making the changes he's said he will.",
      ],
    },
    {
      character: "heart",
      label: "positive heart",
      title: "Anky loves you.",
      body: [
        "He loves you on your happiest days, your hardest days and all the ordinary days in between.",
        "He's sorry for the times he hasn't shown you that properly.",
        "He wants to become a better partner to you, and he wants you to feel how loved you are, not just when he says it, but in the little things he does every single day.",
        "You mean so much to him, Appy.",
      ],
    },
  ],

  finalButton: "One last little thing... ♡",

  ending: {
    title: "In case you ever forget, you are so incredibly loved.",
    subtitle:
      "I'm sorry for the times I've made you feel otherwise. Thank you for being you. I love you, and I want to do better for you.",
    again: "Read my little letter again",
  },
};
