export interface Packet {
    bytes: Uint8Array<ArrayBuffer>;
    key: boolean;
    time: number;
}
export declare function movie(width: number, height: number, fps: number, avcc: Uint8Array, frames: Packet[]): Blob;
