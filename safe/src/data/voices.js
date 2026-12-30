// Written by tools/sound/people.py: who says what, all in sounds/voices.mp3 after a click. [where it starts, how long], and for DIE and BLED when it's cut off.
export const CRIT = {
  rabbit: {"Stay down!": [0.4005, 1.27], "Is that it?": [1.7505, 0.829], "Next!": [2.6593, 0.826], "Did you SEE that?": [3.5658, 1.134], "Too easy!": [4.7799, 1.075], "Pathetic!": [5.935, 1.12], "Who else wants some?": [7.1347, 1.352]},
  frog: {"Right between the eyes.": [8.5666, 1.717], "One does try.": [10.364, 1.167], "Oh, beautiful shot!": [11.6114, 1.625], "You're welcome!": [13.3168, 0.883]},
  wasp: {"There we are!": [14.28, 0.965], "Oh, that was a good one!": [15.3245, 1.357], "Sorry, dear!": [16.7617, 0.984], "Got you!": [17.8262, 0.661]},
  shark: {"Whoa, was that me?": [18.5672, 1.519], "Sorry, mate!": [20.1659, 1.021], "Got 'im!": [21.2671, 0.74], "Come on, then!": [22.0875, 0.971], "Down you go!": [23.1382, 1.064]},
  alien: {"Called it.": [24.2822, 0.782], "Critical hit. Obviously.": [25.1442, 1.87], "Nailed it.": [27.0941, 0.814], "Easy.": [27.9879, 0.758], "That was skill.": [28.8259, 1.107], "Too slow!": [30.0124, 0.918]},
  ghost: {"Boo!": [31.0104, 0.651], "Ooh, that's gonna leave a mark!": [31.7415, 2.157], "Surprise!": [33.978, 1.021], "Ta-da!": [35.0793, 0.872], "And it's gone!": [36.031, 1.113]},
  lizard: {"Oh! Sorry.": [37.2239, 1.3], "That was a lot.": [38.6035, 1.062], "Leave them alone!": [39.7456, 1.177], "Stay back!": [41.003, 0.928], "Got you.": [42.0113, 0.698], "It's all right. It's done.": [42.7897, 1.701]},
  doctor: {"Oh, that's textbook!": [44.5705, 1.472], "It worked! It actually worked!": [46.1226, 2.063], "Fascinating!": [48.2656, 1.078], "I knew it!": [49.4234, 0.925], "That's science!": [50.4284, 1.146]},
};
export const DIE = {
  rabbit: [[51.6545, 1.44, 0.49], [53.1745, 1.45, 0.5]],
  wasp: [[54.7045, 1.81, 0.86], [56.5945, 1.76, 0.81]],
  alien: [[58.4345, 1.85, 0.9], [60.3645, 1.85, 0.9]],
  doctor: [[62.2945, 1.74, 0.79], [64.1145, 2.03, 1.08]],
  frog: [[66.2245, 1.64, 0.69], [67.9445, 1.38, 0.43]],
  ghost: [[69.4045, 1.48, 0.53], [70.9645, 1.45, 0.5]],
  shark: [[72.4945, 1.93, 0.98], [74.5045, 1.63, 0.68]],
  lizard: [[76.2145, 1.7, 0.75], [77.9945, 1.55, 0.6]],
};
export const BLED = {
  rabbit: [[79.6245, 1.88, 1.08]],
  wasp: [[81.5845, 1.25, 0.45]],
  alien: [[82.9145, 1.23, 0.43]],
  doctor: [[84.2245, 1.33, 0.53]],
  frog: [[85.6345, 1.53, 0.73]],
  ghost: [[87.2445, 1.53, 0.73]],
  shark: [[88.8545, 1.83, 1.03]],
  lizard: [[90.7645, 1.48, 0.68]],
};
