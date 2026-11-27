class BaseMigration {
  async exec(sql, query) {
    await sql.unsafe(query)
  }

  async tableExists(sql, tableName) {
    const result = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = ${tableName}
      ) as exists
    `
    return result[0]?.exists || false
  }
}

export default class CreateQuacksScoreboards extends BaseMigration {
  id = 7
  name = 'Create quacks_scoreboards and quacks_players tables'

  async up(sql) {
    if (await this.tableExists(sql, 'quacks_scoreboards')) {
      console.log('📝 quacks_scoreboards table already exists, skipping')
    } else {
      console.log('🔄 Creating quacks_scoreboards table...')
      await this.exec(sql, `
        CREATE TABLE quacks_scoreboards (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          token VARCHAR(64) UNIQUE NOT NULL,
          created_by UUID REFERENCES users(id) ON DELETE SET NULL,
          round SMALLINT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `)
      console.log('✅ quacks_scoreboards table created successfully!')
    }

    if (await this.tableExists(sql, 'quacks_players')) {
      console.log('📝 quacks_players table already exists, skipping')
    } else {
      console.log('🔄 Creating quacks_players table...')
      await this.exec(sql, `
        CREATE TABLE quacks_players (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          scoreboard_id UUID NOT NULL REFERENCES quacks_scoreboards(id) ON DELETE CASCADE,
          name VARCHAR(40) NOT NULL,
          color VARCHAR(20) NOT NULL,
          score INTEGER NOT NULL,
          seat SMALLINT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          UNIQUE (scoreboard_id, color)
        )
      `)
      console.log('✅ quacks_players table created successfully!')
    }
  }
}
