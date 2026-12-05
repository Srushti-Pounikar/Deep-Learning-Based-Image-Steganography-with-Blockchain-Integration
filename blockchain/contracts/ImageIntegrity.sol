// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ImageIntegrity {
    struct ImageRecord {
        address registeredBy;
        uint256 registeredAt;
        bool exists;
    }

    mapping(bytes32 => ImageRecord) private records;

    event ImageRegistered(
        bytes32 indexed imageHash,
        address indexed registeredBy,
        uint256 registeredAt
    );

    function registerImage(bytes32 imageHash) external {
        require(imageHash != bytes32(0), "Empty image hash");
        require(!records[imageHash].exists, "Already registered");

        records[imageHash] = ImageRecord({
            registeredBy: msg.sender,
            registeredAt: block.timestamp,
            exists: true
        });

        emit ImageRegistered(
            imageHash,
            msg.sender,
            block.timestamp
        );
    }

    function verifyImage(bytes32 imageHash)
        external
        view
        returns (bool)
    {
        return records[imageHash].exists;
    }

    function getRecord(bytes32 imageHash)
        external
        view
        returns (
            address registeredBy,
            uint256 registeredAt,
            bool exists
        )
    {
        ImageRecord memory record = records[imageHash];

        return (
            record.registeredBy,
            record.registeredAt,
            record.exists
        );
    }
}