import { EmbedBuilder } from 'discord.js';
import type { EmbedFactoryAccess, EmbedOptions } from '../types/addon';
import type { BrandingConfig } from '../types/config';
export declare class EmbedFactory implements EmbedFactoryAccess {
    private readonly brandColor;
    private readonly footerText;
    constructor(branding?: BrandingConfig);
    info(title: string, description: string, options?: EmbedOptions): EmbedBuilder;
    success(title: string, description: string, options?: EmbedOptions): EmbedBuilder;
    warning(title: string, description: string, options?: EmbedOptions): EmbedBuilder;
    error(title: string, description: string, options?: EmbedOptions): EmbedBuilder;
    private base;
}
//# sourceMappingURL=EmbedFactory.d.ts.map