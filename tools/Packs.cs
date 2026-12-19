// Build from the repository root. Only the original inventory rows are inputs.
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;

class Packs
{
    static readonly string[] Names = { "production", "staging", "ferrite", "aux01", "dev" };
    static readonly int[] FullTop = {75, 376, 675, 974};
    static readonly int[] ShortTop = {14, 192, 370, 550};

    // Anchor by centre, top and width as fractions of the master canvas.
    static void Plate(Graphics g, Image sheet, int row, bool small, double cx, double top, double width)
    {
        var canvas = g.VisibleClipBounds;
        int w = (int)Math.Round(canvas.Width * width);
        int h = (int)Math.Round(w * (small ? .215 : .196));
        int x = (int)Math.Round(canvas.Width * cx - w / 2.0);
        int y = (int)Math.Round(canvas.Height * top);
        int cut = h / 5;
        if (x < 0 || y < 0 || x+w > canvas.Width || y+h > canvas.Height)
            throw new InvalidDataException("Plate outside canvas");
        var state = g.Save();
        g.TranslateTransform(x, y);
        using (var path = new GraphicsPath())
        using (var outline = new Pen(Color.FromArgb(12, 17, 21), Math.Max(3, h / 12)))
        {
            path.AddPolygon(new Point[] { new Point(cut,0), new Point(w-cut,0),
                new Point(w,cut), new Point(w,h-cut), new Point(w-cut,h),
                new Point(cut,h), new Point(0,h-cut), new Point(0,cut) });
            g.DrawPath(outline, path);
            g.SetClip(path);
            var source = small ? new Rectangle(395, ShortTop[row], 1382, 158)
                               : new Rectangle(20, FullTop[row], 1214, 238);
            g.DrawImage(sheet, new Rectangle(0,0,w,h), source, GraphicsUnit.Pixel);
        }
        g.Restore(state);
    }

    static void Render(string source, string dest, int id, int row, Image full, Image compact)
    {
        using (var src = new Bitmap(source))
        using (var output = new Bitmap(src.Width, src.Height, PixelFormat.Format32bppArgb))
        {
            using (var g = Graphics.FromImage(output))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                bool round = id==4 || id==6 || id==17 || id==23 || id==25;
                bool shield = id==1 || id==5 || id==10;
                bool character = id==2 || id==9 || id==50;
                if (round || shield || character)
                {
                    double scale = round ? .80 : .88;
                    int dw = (int)(src.Width * scale), dh = (int)(src.Height * scale);
                    g.DrawImage(src, (src.Width-dw)/2, 0, dw, dh);
                    if (round) Plate(g, compact, row, true, .50, .735, .625);
                    else if (shield) Plate(g, compact, row, true, .50, .795, .74);
                    else Plate(g, full, row, false, .50, .827, .78);
                }
                else
                {
                    g.DrawImageUnscaled(src, 0, 0);
                    if (id==3) Plate(g, full, row, false, .487, .045, .275);
                    else if (id==7) Plate(g, full, row, false, .573, .747, .235);
                    else if (id==12) Plate(g, full, row, false, .20, .828, .31);
                    else if (id==51) Plate(g, full, row, false, .5, .785, .28);
                    else if (id==54 || id==56) Plate(g, full, row, false, .655, .886, .255);
                    else if (id>=52 && id<=56) Plate(g, full, row, false, .655, .856, .293);
                    else if (src.Width >= 2.8 * src.Height) Plate(g, full, row, false, .649, .752, .31);
                    else Plate(g, full, row, false, .676, .737, .34);
                }
            }
            output.Save(dest, ImageFormat.Png);
        }
    }

    static void Main(string[] args)
    {
        using (var full = new Bitmap("tools/labels/server.png"))
        using (var compact = new Bitmap("tools/labels/compact.png"))
        foreach (var name in Names)
        {
            if (args.Length>0 && Array.IndexOf(args,name)<0) continue;
            int index = Array.IndexOf(Names,name), count = 0;
            foreach (string line in File.ReadLines("inventory.csv"))
            {
                var fields = line.Split(',');
                int id;
                if (!int.TryParse(fields[0],out id) || id>61 || fields[5]=="archive") continue;
                if (id>=57 && fields[6]!=name) continue;
                string dest = "environments/"+name+"/"+fields[5]+"/"+fields[7]+".png";
                Directory.CreateDirectory(Path.GetDirectoryName(dest));
                if (index==0 || id>=57) File.Copy(fields[1], dest, true);
                else Render(fields[1],dest,id,index-1,full,compact);
                ++count;
            }
            Console.WriteLine("{0}: {1} images", name, count);
        }
    }
}
