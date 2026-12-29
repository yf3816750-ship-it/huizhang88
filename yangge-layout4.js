export const name = "Yangge";
export const author = "AllexY";
export const version = "1";

export default ({ player }) => {
  return ZStack(
    Shade("top", 100),
    Shade("bottom", 120),
    VStack({ spacing: 4 },
      HStack({ spacing: 12 },
        Back().size(36),
        Title().font(16, "semibold"),
        Spacer(),
        Status(),
        AirPlay().size(36), PictureSize().size(36), PictureAspect().size(36),
        PictureInPicture().size(36), Settings().size(36),
      ).topBar(),
      Spacer(),
      HStack({ spacing: 0 }, Spacer(), SkipIntro().size(36)),
      HStack({ spacing: 0, align: "bottom" }, Logo(), Spacer(), Tags()),
      HStack({ spacing: 10 },
        Text(player.time).font(13, "medium").color("#ffffff"),
        SeekBar({ timeRow: false, thickness: 4, knob: 14, track: "#ffffff40" }).color("#ffffff"),
        Text(player.duration).font(13, "medium").color("#ffffff"),
      ),
      HStack({ spacing: 6 },
        PlayPause().size(38),
        Next().size(32),
        Episodes().size(32),
        SkipBack().size(34),
        SkipForward().size(34),
        Spacer(),
        Danmaku().size(32),
        Subtitles().size(32),
        Speed().size(32),
        Rotate().size(32),
      ),
    ).padding(16),
    Lock().size(36).padding({ horizontal: 16 }).align(player.lockOnRight ? "trailing" : "leading"),
  );
};
