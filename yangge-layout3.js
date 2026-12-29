export const name = "Yangge";
export const author = "AllexY";
export const version = "1";

export default ({ player }) => {
  return ZStack(
    Shade("top", 120),
    Shade("bottom", 140),
    VStack({ spacing: 6 },
      HStack({ spacing: 12 },
        Back().size(40).glass(),
        Title().font(17, "semibold"),
        Spacer(),
        Status(),
        AirPlay().size(40), PictureSize().size(40), Favorite().size(40),
        PictureInPicture().size(40), ChangeSource().size(40), Settings().size(40),
      ).topBar(),
      Spacer(),
      HStack({ spacing: 0, align: "bottom" }, Logo(), Spacer(), Tags()),
      HStack({ spacing: 8 },
        Text(player.time).font(13, "medium").color("#ffffff"),
        Spacer(),
        Text(player.duration).font(13, "medium").color("#ffffff"),
      ),
      SeekBar({ timeRow: false, thickness: 4, knob: 14, track: "#ffffff40" }).color("#ffffff"),
      HStack({ spacing: 4 },
        PlayPause().size(40),
        Next().size(34),
        Episodes().size(34),
        SkipBack().size(36),
        SkipForward().size(36),
        Spacer(),
        Danmaku().size(34),
        Subtitles().size(34),
        Speed().size(34),
        Rotate().size(34),
        FullScreen().size(36),
      ),
    ).padding(16),
    Lock().size(40).glass().padding({ horizontal: 16 }).align(player.lockOnRight ? "trailing" : "leading"),
  );
};
