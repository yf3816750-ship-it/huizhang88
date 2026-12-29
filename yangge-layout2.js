// 阳哥布局：暂停左下、按钮一排、时间分两端（基于映匣 Standard 改）
export const name = "阳哥布局";
export const author = "AllexY";
export const version = "3";

const look = {
  glass: {
    back: true, toolbar: true, middle: true, lists: true, choices: true, fullScreen: true, lock: true, saveFrame: true,
    time: true,
  },
  size: {
    back: 36, toolbar: 36, play: 36, skip: 32, lists: 30, choices: 30, fullScreen: 30, lock: 36, saveFrame: 36,
    inlinePlay: 50, inlineSkip: 40,
  },
  color: { icons: null, title: null, played: "#ffffff", track: "#ffffff40", live: null },
  title: [17, "semibold"],
  time: [13, "medium"],
  seekBar: { thickness: 4, knob: 14 },
  badges: { size: null, look: null, tiles: null, show: null },
  liveBadge: 12,
  logo: 1,
  margin: 16, inlineMargin: 8,
  gap: { toolbar: 0, lists: 0, middle: 20, rows: 8 },
  shade: { top: 150, bottom: 150, inlineTop: 70, inlineBottom: 80 },
};

export default ({ player }) => {
  const { inline, upright, bottom } = player;
  const { glass, size, color, gap } = look;
  const icon = (part, side) => part.size(side).color(color.icons);
  const ownRow = upright && !inline && bottom !== "live";

  const toolbar = audio => HStack({ spacing: gap.toolbar },
    Status(),
    [AirPlay(), PictureSize(), PictureAspect(), Favorite(), PictureInPicture(), ChangeSource(), SkipIntro(), audio && Audio(), Settings()]
      .filter(Boolean).map(part => icon(part, size.toolbar)),
  ).glass(glass.toolbar);
  const back = () => icon(Back(), size.back).glass(glass.back);
  const title = () => HStack({ spacing: 12 }, Title().font(...look.title).color(color.title), Spacer(), TitleStatus());
  const topRows = audio => inline
    ? HStack({ spacing: 0 }, back(), Spacer(), toolbar(audio))
    : ViewThatFits(
        HStack({ spacing: 12 }, back(), title().minWidth(160), toolbar(audio)),
        VStack({ spacing: 10, align: "trailing" }, HStack({ spacing: 12 }, back(), Spacer(), toolbar(audio)), title()),
        VStack({ spacing: 10, align: "trailing" }, HStack(Spacer(), toolbar(audio)), HStack({ spacing: 12 }, back(), title())),
      );
  const top = ViewThatFits(
    topRows(true),
    VStack({ spacing: 10, align: "trailing" }, topRows(false), icon(Audio(), size.toolbar).glass(glass.toolbar)),
  );

  // 底部一排：暂停、下一集、选集、快退、快进 在左；弹幕字幕倍速在右
  const transport = names => HStack({ spacing: gap.lists },
    icon(PlayPause(), size.play).keepsPlace(),
    [Next(), Episodes({ names }), Channels({ names }), Guide({ names }), BackToLive({ names })].map(part => icon(part, size.lists)),
    icon(SkipBack(), size.skip),
    icon(SkipForward(), size.skip),
  ).glass(glass.lists);
  const choices = () => [
    HStack({ spacing: gap.lists }, icon(Unmute(), size.choices), icon(Danmaku(), size.choices), Subtitles().size(size.choices),
      icon(Speed(), size.choices), icon(Rotate(), size.choices)).glass(glass.choices),
    icon(FullScreen(), size.fullScreen).glass(glass.fullScreen),
  ];
  const rowHeight = Math.max(size.play, size.lists, size.choices, size.fullScreen);

  // 时间分两端：timeRow 打开
  const bar = SeekBar({ timeRow: true, track: color.track, ...look.seekBar })
    .font(...look.time).color(color.played).glass(glass.time);

  let controls;
  if (ownRow) {
    const row = ViewThatFits(
      HStack({ spacing: gap.rows }, transport(true), Spacer(), choices()),
      ZStack(transport(false).align("leading"), HStack({ spacing: gap.rows }, choices()).align("trailing")),
    ).hidesWhileScrubbing();
    controls = VStack({ spacing: gap.rows }, bar, ReplayBar(), Rectangle().fill("clear").height(rowHeight).overlay(row));
  } else if (bottom === "replay") {
    const row = names => HStack({ spacing: gap.rows, align: "bottom" },
      ReplayBar(), HStack({ spacing: gap.rows }, transport(names), choices()).hidesWhileScrubbing());
    controls = ViewThatFits(row(true), row(false));
  } else {
    const row = names => HStack({ spacing: gap.rows }, LiveBadge().size(look.liveBadge).color(color.live), transport(names), Spacer(), choices());
    controls = VStack({ spacing: gap.rows }, bar, ViewThatFits(row(true), row(false)).height(rowHeight).hidesWhileScrubbing());
  }

  const badges = Tags({ look: look.badges.look, show: look.badges.show }).size(look.badges.size);
  if (look.badges.tiles !== null) badges.glass(look.badges.tiles);
  const below = VStack({ spacing: 2 },
    HStack({ spacing: 0, align: "bottom" }, Logo().scale(look.logo), Spacer(), badges).hidesWhileScrubbing(),
    controls,
  );

  const lockSide = player.lockOnRight ? "trailing" : "leading", otherSide = player.lockOnRight ? "leading" : "trailing";
  return ZStack(
    Shade("top", inline ? look.shade.inlineTop : look.shade.top),
    Shade("bottom", inline ? look.shade.inlineBottom : look.shade.bottom),
    ZStack(
      top.topBar().align("topTrailing"),
      below.align("bottomTrailing"),
    ).padding(inline ? look.inlineMargin : look.margin),
    icon(Lock(), size.lock).glass(glass.lock).padding({ horizontal: look.margin }).align(lockSide),
    icon(SaveFrame(), size.saveFrame).glass(glass.saveFrame).padding({ horizontal: look.margin }).align(otherSide),
  );
};
