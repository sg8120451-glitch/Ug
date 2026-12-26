"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbedFactory = void 0;
const discord_js_1 = require("discord.js");
const DEFAULT_COLORS = {
    info: 0x5865f2,
    success: 0x57f287,
    warning: 0xfee75c,
    error: 0xed4245,
};
class EmbedFactory {
    brandColor;
    footerText;
    constructor(branding) {
        this.brandColor = branding?.color
            ? parseInt(branding.color.replace('#', ''), 16)
            : DEFAULT_COLORS.info;
        this.footerText = branding?.footerText ?? 'Powered by Omni';
    }
    info(title, description, options) {
        return this.base(this.brandColor, title, description, options);
    }
    success(title, description, options) {
        return this.base(DEFAULT_COLORS.success, title, description, options);
    }
    warning(title, description, options) {
        return this.base(DEFAULT_COLORS.warning, title, description, options);
    }
    error(title, description, options) {
        return this.base(DEFAULT_COLORS.error, title, description, options);
    }
    base(color, title, description, options) {
        const embed = new discord_js_1.EmbedBuilder()
            .setColor(color)
            .setTitle(title)
            .setDescription(description)
            .setFooter({ text: options?.footer ?? this.footerText })
            .setTimestamp();
        if (options?.fields)
            embed.addFields(options.fields);
        if (options?.author)
            embed.setAuthor(options.author);
        if (options?.thumbnail)
            embed.setThumbnail(options.thumbnail);
        if (options?.image)
            embed.setImage(options.image);
        if (options?.url)
            embed.setURL(options.url);
        return embed;
    }
}
exports.EmbedFactory = EmbedFactory;
//# sourceMappingURL=EmbedFactory.js.map