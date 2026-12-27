# VECTOR Car — Ready by 8:10

**Drag the heat up and the ice melts under your hand.**

![VECTOR Car — Ready by 8:10 preview](preview.gif)

**Live demo:** [veraetogrex-portfolio.github.io/vector-car/morning](https://veraetogrex-portfolio.github.io/vector-car/morning/)

A winter morning on one windshield. Frost, water, breath on the glass, falling snow and the street behind them are drawn by one shader from one photo; the app only feeds it a few numbers. Vanilla HTML/CSS/JS, zero dependencies.

## Try it

- The glass is frozen: Ice on the glass 100%. Drag the round heat handle up. The frost melts along a glowing edge and leaves water behind.
- Click Wipers and pull the handle on the blade across the glass. Behind the blade the street is sharp, in front of it everything is still wet.
- Click Heat and drag along the dashboard from −14° to 21°. The breath on the glass goes away and the blue street turns warm.
- Click Start. The car pulls away and the snow flies at you: Leaving on time, 8:10 AM. If there is still ice or water on the glass, the car stays where it is and asks you to clear it first.
- Click Set for tomorrow. The frost grows back from the edges and you can start again.
- Try another order: warm the cabin first, then melt half of the ice.
- Keyboard: Tab to a handle and use the arrow keys, Enter and Space press the buttons. With reduced motion turned on in the system, changes happen at once and the snow stands still.

The layout is made for a desktop. On a phone the whole app is scaled to the screen, so small text is hard to read. Without WebGL 2 the app shows the photo of the street and the controls still work.

## Use it

Four files and two folders, no build step:

```
index.html   markup: glass, wipers, dashboard
style.css    styles
script.js    logic: handles, modes, state, one draw per frame
scene.js     the shader: frost, melting, water, breath, snow, drive
assets/      street.jpg and the same photo as street.js for opening from disk
fonts/       Geist, Chakra Petch
```

Download the repo and open `morning/index.html`, or copy `morning/` into your project.

Another street: replace `assets/street.jpg`. `street.js` holds the same photo as a data URL, because a browser does not give a file from disk to WebGL. If you open the app only from a server, you can delete it.

## License

MIT
