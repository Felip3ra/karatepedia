using Karatepedia.Domain.Katas;

namespace Karatepedia.UnitTests.Domain;

public sealed class KataVideoTests
{
    [Theory]
    [InlineData("https://www.youtube.com/watch?v=ekoLETp6j6k", "ekoLETp6j6k")]
    [InlineData("https://youtube.com/watch?feature=share&v=ekoLETp6j6k&t=10", "ekoLETp6j6k")]
    [InlineData("https://m.youtube.com/watch?v=ekoLETp6j6k", "ekoLETp6j6k")]
    [InlineData("https://youtu.be/ekoLETp6j6k", "ekoLETp6j6k")]
    [InlineData("https://www.youtube.com/shorts/uKN4HX482cU", "uKN4HX482cU")]
    [InlineData("https://www.youtube.com/embed/uKN4HX482cU", "uKN4HX482cU")]
    [InlineData("https://www.youtube-nocookie.com/embed/uKN4HX482cU", "uKN4HX482cU")]
    [InlineData("  https://youtu.be/ekoLETp6j6k  ", "ekoLETp6j6k")]
    public void Reads_the_id_from_youtube_links(string url, string id) => Assert.Equal(id, KataVideo.ParseId(url));

    [Theory]
    [InlineData("")]
    [InlineData("ekoLETp6j6k")]
    [InlineData("http://www.youtube.com/watch?v=ekoLETp6j6k")]
    [InlineData("https://vimeo.com/123456")]
    [InlineData("https://youtube.com.evil.example/watch?v=ekoLETp6j6k")]
    [InlineData("https://www.youtube.com/watch?v=curto")]
    [InlineData("https://www.youtube.com/channel/UCmA1UdAKQHseE76uYikYVuA")]
    [InlineData("https://www.youtube.com/watch?v=ekoLETp6j6k\"><script>")]
    public void Refuses_anything_that_is_not_a_youtube_video(string url) => Assert.Null(KataVideo.ParseId(url));

    [Fact]
    public void Needs_channel_and_caption_and_detects_shorts()
    {
        Assert.Equal(KataVideoErrors.MissingChannel, KataVideo.Create("https://youtu.be/ekoLETp6j6k", " ", "Legenda").Error);
        Assert.Equal(KataVideoErrors.MissingCaption, KataVideo.Create("https://youtu.be/ekoLETp6j6k", "JKA", "").Error);

        var shorts = KataVideo.Create("https://www.youtube.com/shorts/uKN4HX482cU", " JKA ", " Bassai Shō ").Value;
        Assert.Equal(("uKN4HX482cU", "JKA", "Bassai Shō", true), (shorts.YouTubeId, shorts.Channel, shorts.Caption, shorts.IsVertical));
        Assert.Equal("https://www.youtube-nocookie.com/embed/uKN4HX482cU", shorts.EmbedUrl);
        Assert.False(KataVideo.Create("https://youtu.be/ekoLETp6j6k", "JKA", "Unsu").Value.IsVertical);
    }
}
