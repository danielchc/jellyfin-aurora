export type JellyfinItemType = 'Movie' | 'Series' | 'Episode';

export interface JellyfinUser {
	Id: string;
	Name: string;
}

export interface JellyfinAuthResponse {
	AccessToken: string;
	User: JellyfinUser;
	SessionInfo: {
		Id: string;
	};
}

export interface JellyfinImageTags {
	Primary?: string;
	Backdrop?: string;
	Thumb?: string;
}

export interface JellyfinItemsResponse {
	Items: JellyfinBaseItem[];
	TotalRecordCount: number;
	StartIndex: number;
}

export type MediaStreamType = 'Video' | 'Audio' | 'Subtitle';

export interface JellyfinMediaStreamBase {
	Codec: string;
	Language?: string;
	Type: MediaStreamType;
	Index: number;
	IsDefault: boolean;
	IsForced: boolean;
}

export interface JellyfinVideoStream extends JellyfinMediaStreamBase {
	Type: 'Video';
	Width: number;
	Height: number;
	BitRate?: number;
	Profile?: string;
	AspectRatio?: string;
}

export interface JellyfinAudioStream extends JellyfinMediaStreamBase {
	Type: 'Audio';
	Channels?: number;
	ChannelLayout?: string;
	SampleRate?: number;
	BitRate?: number;
}

export interface JellyfinSubtitleStream extends JellyfinMediaStreamBase {
	Type: 'Subtitle';
	IsTextSubtitleStream: boolean;
}

export type JellyfinMediaStream =
	| JellyfinVideoStream
	| JellyfinAudioStream
	| JellyfinSubtitleStream;

export interface JellyfinMediaSource {
	Id: string;
	Path: string;
	Container: string;
	Size: number;
	RunTimeTicks: number;
	Bitrate?: number;
	SupportsTranscoding: boolean;
	SupportsDirectStream: boolean;
	SupportsDirectPlay: boolean;
	DefaultAudioStreamIndex?: number;
	DefaultSubtitleStreamIndex?: number;
	MediaStreams: JellyfinMediaStream[];
}

export interface JellyfinPerson {
	Name: string;
	Id: string;
	Role?: string;
	Type: string;
	PrimaryImageTag?: string;
}

export interface JellyfinStudio {
	Name: string;
	Id: string;
}

export interface JellyfinGenreItem {
	Name: string;
	Id: string;
}

export interface JellyfinBaseItem {
	Name: string;
	ServerId: string;
	Id: string;
	Etag: string;
	DateCreated: string;
	CanDelete: boolean;
	CanDownload: boolean;
	IsFolder: boolean;
	ParentId: string;
	Type: string;
	Path?: string;
	ImageTags?: Record<string, string>;
	BackdropImageTags?: string[];
	MediaType?: string;
	Overview?: string;
	Taglines?: string[];
	CommunityRating?: number;
	CriticRating?: number;
	OfficialRating?: string;
	IsHD?: boolean;
	Genres?: string[];
	GenreItems?: JellyfinGenreItem[];
	OriginalTitle?: string;
	ProductionYear?: number;
	PremiereDate?: string;

	RunTimeTicks?: number;
	HasSubtitles?: boolean;

	Container?: string;

	MediaSources?: JellyfinMediaSource[];
	MediaStreams?: JellyfinMediaStream[];

	People?: JellyfinPerson[];
	Studios?: JellyfinStudio[];
	UserData?: {
		PlaybackPositionTicks: number;
		PlayCount: number;
		IsFavorite: boolean;
		Played: boolean;
		Key: string;
		ItemId: string;
	};
}

export interface JellyfinMovie extends JellyfinBaseItem {
	Type: 'Movie';

	Chapters?: {
		StartPositionTicks: number;
		Name: string;
	}[];
}

export interface JellyfinSeries extends JellyfinBaseItem {
	Type: 'Series';
}

export interface JellyfinEpisode extends JellyfinBaseItem {
	Type: 'Episode';

	IndexNumber?: number;
	SeasonName?: string;
	SeriesName?: string;
	SeriesId?: string;
	SeasonNumber?: number;
	EpisodeNumber?: number;
	ParentIndexNumber?: number;
	ParentName?: string;
}

export interface JellyfinSeason {
	Id: string;
	Name: string;
	IndexNumber?: number;
	Overview?: string;
	ChildCount?: number;
	ProductionYear?: number;
	ImageTags?: Record<string, string>;
	BackdropImageTags?: string[];
	SeriesId?: string;
	SeriesName?: string;
}

export interface JellyfinSeasonsResponse {
	Items: JellyfinSeason[];
	TotalRecordCount: number;
}

export interface JellyfinEpisodesResponse {
	Items: JellyfinEpisode[];
	TotalRecordCount: number;
}
