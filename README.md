<div align="center">
  <img src="app/icon.svg" width="52" alt="">
  <h1>Homelab Paths</h1>
  <p>A few questions to figure out what to do with that little PC you just brought home.</p>
  <p><strong><a href="https://kuyazee.github.io/homelab-paths-zonilyjame-dev/">Build your first homelab →</a></strong></p>
</div>

[![A walkthrough of the media server path, from picking a project to setting up Emby](assets/walkthrough.webp)](https://kuyazee.github.io/homelab-paths-zonilyjame-dev/)

Say you want to watch the movies on your hard drive from the couch. Pick **Media server → Movies and TV → On my home network**. You’ll get [Sofa Cinema](https://kuyazee.github.io/homelab-paths-zonilyjame-dev/?build=media-0-0), a short setup guide for Emby or Jellyfin that ends with playing one file on your TV.

That’s a good first night with a home server.

## Pick a first project

| I want to… | Start here |
| --- | --- |
| Turn on the lights at sunset | [Smart home · Home Assistant](https://kuyazee.github.io/homelab-paths-zonilyjame-dev/guides/home/) |
| Watch my movies on the TV | [Media server · Emby or Jellyfin](https://kuyazee.github.io/homelab-paths-zonilyjame-dev/guides/media/) |
| Keep a folder in sync across computers | [File storage · Syncthing](https://kuyazee.github.io/homelab-paths-zonilyjame-dev/guides/files/) |
| Run a coding agent from my laptop | [AI dev box · OpenCode](https://kuyazee.github.io/homelab-paths-zonilyjame-dev/guides/dev/) |
| Play old games with a friend | [Retro gaming · Batocera](https://kuyazee.github.io/homelab-paths-zonilyjame-dev/guides/game/) |
| Host a game for friends | [Game hosting · AMP](https://kuyazee.github.io/homelab-paths-zonilyjame-dev/guides/hosting/) |
| Deploy a project from Git | [Self-hosted apps · Coolify or OpenShip](https://kuyazee.github.io/homelab-paths-zonilyjame-dev/guides/apps/) |

Pick as many projects as you like. Each gets its own guide. Drag the mini PC to look around, or choose **See inside** to find the RAM and SSD.

**Copy link** lets a friend open the same build. **Save card** gives you a PNG to post. The `?build=` part of the link contains your project choices. Like any query string, it can appear in hosting logs. There’s no account or survey database.

## Run it locally

Use Node.js 22 and npm.

```sh
git clone https://github.com/kuyazee/homelab-paths-zonilyjame-dev.git
cd homelab-paths-zonilyjame-dev
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To test the static site, install Python 3 and run the following from the project folder.

```sh
npx playwright install chromium
npm run build
npm test
```

The build writes the site to `out/`. The [Pages workflow](.github/workflows/pages.yml) supplies the project path for GitHub hosting.

## A few things to know

- A modern phone or desktop browser works. The 3D view uses WebGL 2. A still image takes its place if WebGL is unavailable.
- The mini PC is a visual example. Check your own ports, memory and storage before following a guide.
- The planner can’t install software or check your hardware. Back up a drive before writing a new operating system to it.

## Help improve a path

If a guide skips the part where you got stuck, [open an issue](https://github.com/kuyazee/homelab-paths-zonilyjame-dev/issues). Include your build link and the first step that didn’t work.

For a new path, start with one thing someone can try at home. Include the official setup guide and a way to tell whether it worked.
